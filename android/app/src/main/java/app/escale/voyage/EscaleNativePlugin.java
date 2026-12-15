package app.escale.voyage;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.print.EscalePdfWriter;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Petites fonctions Android pour Escale : imprimer / enregistrer en PDF, et partager. */
@CapacitorPlugin(name = "EscaleNative")
public class EscaleNativePlugin extends Plugin {

    /** Ouvre la fenêtre d'impression d'Android (avec « Enregistrer au format PDF »). */
    @PluginMethod
    public void print(PluginCall call) {
        final String name = call.getString("name", "Escale");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                final PrintDocumentAdapter inner = getBridge().getWebView().createPrintDocumentAdapter(name);
                PrintDocumentAdapter wrap = new PrintDocumentAdapter() {
                    @Override public void onStart() { inner.onStart(); }
                    @Override public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle b) { inner.onLayout(o, n, c, cb, b); }
                    @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback cb) { inner.onWrite(p, d, c, cb); }
                    @Override public void onFinish() { inner.onFinish(); call.resolve(); }
                };
                pm.print(name, wrap, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.NA_LETTER).build());
            } catch (Exception e) {
                call.reject("print", e);
            }
        });
    }

    /** Partage un texte (courriel, notes, messages…). */
    @PluginMethod
    public void shareText(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_SUBJECT, call.getString("title", ""));
        i.putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
        try {
            getActivity().startActivity(Intent.createChooser(i, call.getString("title", "Partager")));
            call.resolve();
        } catch (Exception e) {
            call.reject("share", e);
        }
    }

    /** Écrit un fichier puis ouvre le partage d'Android (Drive, courriel…). */
    @PluginMethod
    public void shareFile(PluginCall call) {
        String name = call.getString("name", "Escale.json").replaceAll("[\\\\/:*?\"<>|]+", "");
        try {
            File dir = new File(getContext().getCacheDir(), "partage");
            dir.mkdirs();
            File f = new File(dir, name);
            try (FileOutputStream out = new FileOutputStream(f)) {
                out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType(call.getString("mime", "application/json"));
            i.putExtra(Intent.EXTRA_STREAM, uri);
            i.putExtra(Intent.EXTRA_SUBJECT, name);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent ch = Intent.createChooser(i, call.getString("title", "Enregistrer la sauvegarde"));
            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(ch);
            call.resolve(new JSObject());
        } catch (Exception e) {
            call.reject("shareFile", e);
        }
    }

    /** Fabrique le PDF de la page (style impression), le range dans Téléchargements et ouvre le partage. */
    @PluginMethod
    public void savePdf(PluginCall call) {
        String raw = call.getString("name", "Escale");
        final String name = raw.replaceAll("[\\\\/:*?\"<>|]+", "").trim() + ".pdf";
        getActivity().runOnUiThread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "partage");
                dir.mkdirs();
                File f = new File(dir, name);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.NA_LETTER)
                        .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 600, 600))
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                        .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                        .build();
                PrintDocumentAdapter adapter = getBridge().getWebView().createPrintDocumentAdapter(name);
                EscalePdfWriter.write(adapter, attrs, f, new EscalePdfWriter.Done() {
                    @Override
                    public void ok(File file) {
                        boolean saved = copyToDownloads(file, name);
                        try {
                            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
                            Intent i = new Intent(Intent.ACTION_SEND);
                            i.setType("application/pdf");
                            i.putExtra(Intent.EXTRA_STREAM, uri);
                            i.putExtra(Intent.EXTRA_SUBJECT, name);
                            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            Intent ch = Intent.createChooser(i, "Partager le livret");
                            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            getActivity().startActivity(ch);
                        } catch (Exception ignored) {}
                        JSObject r = new JSObject();
                        r.put("saved", saved);
                        call.resolve(r);
                    }

                    @Override
                    public void fail(String why) {
                        call.reject("pdf: " + why);
                    }
                });
            } catch (Exception e) {
                call.reject("pdf", e);
            }
        });
    }

    private boolean copyToDownloads(File file, String name) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false;
        try {
            ContentResolver cr = getContext().getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.DISPLAY_NAME, name);
            v.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
            v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            Uri u = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) return false;
            try (InputStream in = new FileInputStream(file); OutputStream out = cr.openOutputStream(u)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
