/*
 * Statistiky návštěvnosti (Celkem / Měsíc / Den).
 * Čte veřejné počty z GoatCounteru; sám nic nepočítá a nic neukládá.
 * Adresu účtu bere ze značky <script data-goatcounter="..."> na stránce,
 * takže kód účtu stačí nastavit na jednom místě (v HTML).
 */
(function () {
    'use strict';

    // Které číslo z GoatCounteru ukázat:
    //   'count_unique' = návštěvníci, 'count' = zobrazení stránek.
    // Když pole v odpovědi chybí, použije se to druhé.
    var POLE = 'count_unique';

    var znacka = document.querySelector('script[data-goatcounter]');
    if (!znacka) { return; }

    // https://KOD.goatcounter.com/count  ->  https://KOD.goatcounter.com/counter/TOTAL.json
    var zaklad = znacka.getAttribute('data-goatcounter')
        .replace(/\/count\/?$/, '/counter/TOTAL.json');

    function dvouciferne(n) { return n < 10 ? '0' + n : String(n); }

    // Místní datum ve tvaru RRRR-MM-DD (toISOString by posunulo den o časové pásmo).
    function datum(d) {
        return d.getFullYear() + '-' + dvouciferne(d.getMonth() + 1) + '-' + dvouciferne(d.getDate());
    }

    function nacti(adresa, prvek) {
        if (!prvek) { return; }
        fetch(adresa)
            .then(function (odpoved) {
                if (!odpoved.ok) { throw new Error('HTTP ' + odpoved.status); }
                return odpoved.json();
            })
            .then(function (data) {
                var hodnota = (data[POLE] !== undefined) ? data[POLE] : data.count;
                // GoatCounter vrací číslo jako text se mezerou po tisících ("1 234")
                var cislo = parseInt(String(hodnota).replace(/\D/g, ''), 10);
                prvek.textContent = isNaN(cislo) ? '–' : cislo.toLocaleString('cs-CZ');
            })
            .catch(function () {
                prvek.textContent = '–';
            });
    }

    var dnes = new Date();
    var prvniVMesici = new Date(dnes.getFullYear(), dnes.getMonth(), 1);

    nacti(zaklad, document.getElementById('stat-celkem'));
    nacti(zaklad + '?start=' + datum(prvniVMesici), document.getElementById('stat-mesic'));
    nacti(zaklad + '?start=' + datum(dnes), document.getElementById('stat-den'));
})();
