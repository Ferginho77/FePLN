import { useEffect, useState, useMemo } from 'react';


export default function PTanah() {

    return(
        <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 sm:gap-7 text-slate-800 dark:text-slate-200">
            <div className="space-y-6 pb-12">
                 <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 pb-1">
                    <div>
                    <p className="mb-2 text-[0.7rem] font-bold tracking-[0.14em] text-green-700 dark:text-green-400 uppercase">
                        CONTROL BIDANG PERIZINAN
                    </p>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-[1.15]">
                        Pembaruan Mingguan Perizinan
                    </h1>
                    <p className="mt-[0.6rem] max-w-xl text-[0.85rem] sm:text-[0.925rem] leading-relaxed text-slate-500 dark:text-slate-400">
                        Pilih proyek terlebih dahulu, lalu tentukan jenis izin yang sedang berjalan untuk mengisi formulir tahapan, eviden, dan catatan mingguan.
                    </p>
                    </div>
                </header>
            </div>
        </main>
    );
}