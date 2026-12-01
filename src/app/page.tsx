import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Users,
  Printer,
  CreditCard,
  BarChart3,
  ArrowRight,
  ScrollText,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#172033] flex flex-col selection:bg-[#2563eb] selection:text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#2563eb] flex items-center justify-center text-white">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#172033]">
              Invo<span className="text-[#2563eb]">Ger</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748b]" aria-label="Navigasi Utama">
            <a href="#fitur" className="hover:text-[#172033] transition-colors">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-[#172033] transition-colors">
              Cara Kerja
            </a>
            <a href="#harga" className="hover:text-[#172033] transition-colors">
              Harga
            </a>
            <a href="#faq" className="hover:text-[#172033] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-[#334155] hover:text-[#172033] px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded-lg transition-colors"
            >
              Buat Akun Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="pt-12 pb-16 md:pt-20 md:pb-24 border-b border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 text-left">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#172033] leading-[1.15]">
                  Buat Invoice dan Penawaran Bisnis Lebih Rapi dalam Hitungan Menit
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#64748b] leading-relaxed">
                  Kelola daftar pelanggan, terbitkan penawaran harga, ubah menjadi invoice dalam satu klik, unduh PDF A4 siap kirim, dan catat pelunasan pembayaran tanpa perlu software akuntansi yang rumit.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm sm:text-base transition-colors"
                  >
                    <span>Buat Invoice Gratis</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#harga"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-slate-50 border border-[#cbd5e1] text-[#172033] font-medium text-sm sm:text-base transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
                    <span>Lihat Paket Harga</span>
                  </a>
                </div>

                <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#64748b]">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>Gratis 10 invoice dan 10 penawaran per bulan</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>Format Rupiah (IDR) dan tanggal Indonesia</span>
                  </li>
                </ul>
              </div>

              {/* HONEST DOCUMENT PREVIEW */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:p-6">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                    <span className="text-xs font-semibold text-[#334155]">
                      Contoh Pratinjau Dokumen
                    </span>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#eff6ff] text-[#1d4ed8] border border-blue-200">
                      Format PDF A4
                    </span>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <p className="text-xs font-medium text-[#64748b]">Dari</p>
                        <p className="text-sm font-bold text-[#172033] mt-0.5">[Nama Bisnis Anda]</p>
                        <p className="text-xs text-[#64748b]">[Alamat &amp; NPWP Opsional]</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#2563eb]">
                          INVOICE
                        </p>
                        <p className="text-xs font-mono text-[#334155] mt-0.5">INV-YYYYMM-0001</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[#64748b]">Ditagihkan kepada: </span>
                        <span className="font-semibold text-[#172033]">[Nama Pelanggan]</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                        Menunggu Pembayaran
                      </span>
                    </div>

                    <div className="rounded-lg border border-slate-200 overflow-hidden">
                      <div className="grid grid-cols-12 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-[#64748b] border-b border-slate-200">
                        <div className="col-span-6">Deskripsi Item</div>
                        <div className="col-span-2 text-right">Qty</div>
                        <div className="col-span-4 text-right">Subtotal</div>
                      </div>
                      <div className="divide-y divide-slate-100 text-xs">
                        <div className="grid grid-cols-12 px-3 py-2.5 text-[#172033]">
                          <div className="col-span-6">[Jasa atau Produk 1]</div>
                          <div className="col-span-2 text-right tabular-nums">1</div>
                          <div className="col-span-4 text-right tabular-nums text-[#64748b]">
                            [Nominal IDR]
                          </div>
                        </div>
                        <div className="grid grid-cols-12 px-3 py-2.5 text-[#172033]">
                          <div className="col-span-6">[Jasa atau Produk 2]</div>
                          <div className="col-span-2 text-right tabular-nums">2</div>
                          <div className="col-span-4 text-right tabular-nums text-[#64748b]">
                            [Nominal IDR]
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <span className="text-[#64748b]">Subtotal, Diskon, Pajak &amp; Sisa Tagihan</span>
                      <span className="font-bold text-[#172033]">Dihitung Otomatis</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE FEATURES SECTION */}
        <section id="fitur" className="py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Dirancang untuk Kebutuhan Penagihan Bisnis Indonesia
              </h2>
              <p className="text-[#64748b] mt-2 text-sm sm:text-base">
                Fokus pada alur kerja yang paling sering dipakai pemilik usaha kecil, freelancer, dan agensi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Feature Utama (lebih menonjol untuk variasi hierarki) */}
              <div className="md:col-span-6 p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#eff6ff] text-[#2563eb] flex items-center justify-center mb-4">
                    <ScrollText className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#172033] mb-2">
                    Penawaran Harga ke Invoice dalam Satu Klik
                  </h3>
                  <p className="text-sm text-[#64748b] leading-relaxed">
                    Susun penawaran harga (quotation) lengkap dengan diskon dan pajak. Begitu klien menyetujui, konversi langsung menjadi invoice resmi tanpa mengetik ulang item transaksi.
                  </p>
                </div>
                <p className="mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-[#2563eb]">
                  Perhitungan subtotal, diskon, dan pajak tervalidasi di server
                </p>
              </div>

              {/* Tiga fitur pendukung dengan komposisi daftar bersih */}
              <div className="md:col-span-6 grid grid-cols-1 gap-4">
                <div className="p-5 rounded-xl bg-white border border-slate-200 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#172033]">
                      Manajemen Data Pelanggan
                    </h3>
                    <p className="text-sm text-[#64748b] mt-1 leading-relaxed">
                      Simpan nama, email, telepon, dan alamat pelanggan. Pilih pelanggan langsung dari formulir saat membuat dokumen.
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white border border-slate-200 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
                    <Printer className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#172033]">
                      Cetak dan Unduh PDF A4 Resmi
                    </h3>
                    <p className="text-sm text-[#64748b] mt-1 leading-relaxed">
                      Tampilan dokumen bersih berlatar putih khusus ukuran A4, siap cetak atau dikirim langsung via WhatsApp dan email.
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white border border-slate-200 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
                    <BarChart3 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#172033]">
                      Pencatatan Pembayaran dan Piutang
                    </h3>
                    <p className="text-sm text-[#64748b] mt-1 leading-relaxed">
                      Catat pembayaran bertahap maupun pelunasan penuh. Sisa tagihan dan status invoice diperbarui otomatis.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="cara-kerja" className="py-16 md:py-20 bg-white border-y border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Alur Kerja Penggunaan InvoGer
              </h2>
              <p className="text-[#64748b] mt-2 text-sm sm:text-base">
                Tiga tahap utama dari pengaturan identitas bisnis hingga pencatatan pelunasan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-[#f8fafc] border border-slate-200">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563eb] text-white font-bold text-sm mb-4">
                  1
                </span>
                <h3 className="text-base font-semibold text-[#172033] mb-2">
                  Lengkapi Profil Bisnis
                </h3>
                <p className="text-sm text-[#64748b] leading-relaxed">
                  Isi nama bisnis, email, nomor telepon, alamat, serta NPWP opsional untuk ditampilkan di setiap dokumen.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-[#f8fafc] border border-slate-200">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563eb] text-white font-bold text-sm mb-4">
                  2
                </span>
                <h3 className="text-base font-semibold text-[#172033] mb-2">
                  Buat Penawaran atau Invoice
                </h3>
                <p className="text-sm text-[#64748b] leading-relaxed">
                  Pilih pelanggan, tambahkan rincian barang atau jasa dalam Rupiah, lalu sesuaikan diskon dan pajak.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-[#f8fafc] border border-slate-200">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563eb] text-white font-bold text-sm mb-4">
                  3
                </span>
                <h3 className="text-base font-semibold text-[#172033] mb-2">
                  Kirim PDF dan Catat Pembayaran
                </h3>
                <p className="text-sm text-[#64748b] leading-relaxed">
                  Unduh PDF A4 untuk dikirim ke klien, lalu catat setiap pembayaran masuk hingga status invoice lunas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING TEASER SECTION */}
        <section id="harga" className="py-16 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Pilihan Paket Sederhana dan Transparan
              </h2>
              <p className="text-[#64748b] mt-2 text-sm sm:text-base">
                Gunakan paket Free selamanya untuk memulai, atau aktifkan Premium kapan saja saat volume dokumen meningkat.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Free Plan */}
              <div className="p-7 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-[#172033]">Starter Free</h3>
                  <p className="text-xs text-[#64748b] mt-1">
                    Untuk freelancer dan bisnis rintisan
                  </p>
                  <div className="mt-4 mb-6 pb-5 border-b border-slate-100">
                    <span className="text-3xl font-extrabold text-[#172033] tabular-nums">Rp 0</span>
                    <span className="text-[#64748b] text-xs ml-1">/ bulan</span>
                  </div>
                  <ul className="space-y-3 text-sm text-[#334155]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Maksimal 10 invoice per bulan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Maksimal 10 penawaran per bulan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Konversi penawaran ke invoice</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Cetak dan unduh PDF A4</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="mt-8 w-full text-center py-2.5 px-4 rounded-lg border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#172033] font-semibold text-sm transition-colors"
                >
                  Daftar Gratis
                </Link>
              </div>

              {/* Premium Plan */}
              <div className="p-7 rounded-xl bg-white border-2 border-[#2563eb] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#172033]">Premium Unlimited</h3>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#eff6ff] text-[#1d4ed8] text-xs font-semibold">
                      Tanpa Kuota
                    </span>
                  </div>
                  <p className="text-xs text-[#64748b] mt-1">
                    Untuk bisnis dan agensi dengan transaksi rutin
                  </p>
                  <div className="mt-4 mb-6 pb-5 border-b border-slate-100">
                    <span className="text-3xl font-extrabold text-[#172033] tabular-nums">
                      Rp 29.000
                    </span>
                    <span className="text-[#64748b] text-xs ml-1">/ bulan</span>
                  </div>
                  <ul className="space-y-3 text-sm text-[#334155]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#172033]">Invoice tanpa batas kuota</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#172033]">Penawaran tanpa batas kuota</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span>Laporan omzet dan ekspor PDF</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span>Pencatatan riwayat pembayaran penuh</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 space-y-2.5">
                  <Link
                    href="/register?plan=premium"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm transition-colors"
                  >
                    <span>Pilih Paket Premium</span>
                  </Link>
                  <Link
                    href="/pricing"
                    className="w-full inline-flex items-center justify-center text-xs text-[#2563eb] hover:text-[#1d4ed8] font-medium py-1 transition-colors"
                  >
                    Lihat perbandingan detail di halaman harga
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-16 md:py-20 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Pertanyaan yang Sering Diajukan
              </h2>
              <p className="text-sm text-[#64748b] mt-1">
                Informasi praktis seputar kuota bulanan, konversi penawaran, dan ekspor PDF.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-[#f8fafc]">
              <div className="p-5 sm:p-6">
                <h3 className="text-base font-semibold text-[#172033]">
                  Apakah InvoGer benar-benar bisa dipakai secara gratis?
                </h3>
                <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                  Ya. Paket Starter Free dapat digunakan gratis dengan kuota 10 invoice dan 10 penawaran setiap bulan tanpa perlu kartu kredit saat mendaftar.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="text-base font-semibold text-[#172033]">
                  Bagaimana cara mengubah penawaran (quotation) menjadi invoice?
                </h3>
                <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                  Buka rincian penawaran yang sudah disetujui klien, lalu klik tombol &ldquo;Konversi ke Invoice&rdquo;. Data pelanggan dan seluruh item transaksi akan langsung disalin menjadi invoice baru.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="text-base font-semibold text-[#172033]">
                  Apakah dokumen PDF siap dikirim langsung ke klien?
                </h3>
                <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                  Tentu. Tampilan cetak PDF diformat khusus untuk kertas A4 yang bersih dan mudah dibaca tanpa elemen navigasi web, siap dicetak atau dikirim via WhatsApp dan email.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="text-base font-semibold text-[#172033]">
                  Bagaimana jika kuota dokumen bulanan saya habis?
                </h3>
                <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                  Anda dapat mengaktifkan paket Premium di halaman Harga atau menu Pengaturan Langganan untuk akses tanpa batas selama 30 hari. Kuota paket Free juga di-reset otomatis setiap awal bulan kalender (UTC).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CALL TO ACTION */}
        <section className="py-16 border-t border-slate-200 bg-[#eff6ff]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] tracking-tight">
              Siap Mengelola Tagihan Bisnis Lebih Rapi?
            </h2>
            <p className="mt-3 text-[#64748b] text-sm sm:text-base max-w-xl mx-auto">
              Buat akun gratis dan mulai terbitkan penawaran serta invoice bisnis Anda hari ini.
            </p>
            <div className="mt-7">
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm sm:text-base transition-colors"
              >
                Daftar Akun Gratis Sekarang
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white text-[#64748b] py-10 text-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#2563eb] flex items-center justify-center text-white font-bold text-xs">
              IG
            </div>
            <span className="font-bold text-[#172033] text-base">InvoGer</span>
            <span className="text-slate-300 mx-1">|</span>
            <span className="text-xs text-[#64748b]">Aplikasi Invoice &amp; Penawaran</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm">
            <Link href="/pricing" className="hover:text-[#172033] transition-colors">
              Harga
            </Link>
            <Link href="/login" className="hover:text-[#172033] transition-colors">
              Masuk
            </Link>
            <Link href="/register" className="hover:text-[#172033] transition-colors">
              Daftar
            </Link>
            <Link href="/terms" className="hover:text-[#172033] transition-colors">
              Syarat &amp; Ketentuan
            </Link>
            <Link href="/privacy" className="hover:text-[#172033] transition-colors">
              Kebijakan Privasi
            </Link>
          </div>

          <p className="text-xs text-[#64748b]">
            &copy; 2026 InvoGer. Hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
