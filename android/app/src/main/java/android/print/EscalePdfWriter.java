package android.print;

import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import java.io.File;

/**
 * Écrit dans un fichier PDF ce qu'afficherait la fenêtre d'impression, sans l'ouvrir.
 * (Cette classe doit être dans le paquet android.print pour pouvoir créer les « callbacks » d'impression.)
 */
public class EscalePdfWriter {
    public interface Done {
        void ok(File file);
        void fail(String why);
    }

    public static void write(final PrintDocumentAdapter adapter, PrintAttributes attrs, final File file, final Done done) {
        adapter.onStart();
        adapter.onLayout(null, attrs, null, new PrintDocumentAdapter.LayoutResultCallback() {
            @Override
            public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                try {
                    final ParcelFileDescriptor pfd = ParcelFileDescriptor.open(file,
                            ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_TRUNCATE | ParcelFileDescriptor.MODE_READ_WRITE);
                    adapter.onWrite(new PageRange[]{PageRange.ALL_PAGES}, pfd, new CancellationSignal(),
                            new PrintDocumentAdapter.WriteResultCallback() {
                                @Override
                                public void onWriteFinished(PageRange[] pages) {
                                    try { pfd.close(); } catch (Exception ignored) {}
                                    adapter.onFinish();
                                    done.ok(file);
                                }

                                @Override
                                public void onWriteFailed(CharSequence error) {
                                    try { pfd.close(); } catch (Exception ignored) {}
                                    adapter.onFinish();
                                    done.fail(String.valueOf(error));
                                }

                                @Override
                                public void onWriteCancelled() {
                                    try { pfd.close(); } catch (Exception ignored) {}
                                    adapter.onFinish();
                                    done.fail("annulé");
                                }
                            });
                } catch (Exception e) {
                    adapter.onFinish();
                    done.fail(String.valueOf(e));
                }
            }

            @Override
            public void onLayoutFailed(CharSequence error) {
                adapter.onFinish();
                done.fail(String.valueOf(error));
            }

            @Override
            public void onLayoutCancelled() {
                adapter.onFinish();
                done.fail("annulé");
            }
        }, null);
    }
}
