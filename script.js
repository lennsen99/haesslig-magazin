/* hæßlig-magazin – Skript
   Vergrößert die Fotos der Galerien (Klick auf ein Bild). Navigation mit Pfeiltasten und Esc. */

(function () {
  'use strict';

  // Die Bildansicht liegt im iPhone-Rahmen (.phone) über dem Bildschirm, nicht über dem ganzen Fenster.
  // Deshalb show() statt showModal(): Sperren der Seite (inert), Esc und Fokus-Rückgabe übernimmt das Skript.
  var lb = null, lbImg, lbCount, liste = [], index = 0, titel = '', ausloeser = null;
  var rahmen = document.querySelector('.phone');
  var bildschirm = document.querySelector('.screen');

  function bauen() {
    lb = document.createElement('dialog');
    lb.className = 'lightbox';
    lb.setAttribute('aria-label', 'Bildansicht');
    lb.innerHTML =
      '<button type="button" class="lb-close">Schließen</button>' +
      '<button type="button" class="lb-prev" aria-label="Vorheriges Bild">Zurück</button>' +
      '<img alt="">' +
      '<button type="button" class="lb-next" aria-label="Nächstes Bild">Weiter</button>' +
      '<p class="lb-count" aria-live="polite"></p>';
    (rahmen || document.body).appendChild(lb);
    lbImg = lb.querySelector('img');
    lbCount = lb.querySelector('.lb-count');

    lb.querySelector('.lb-close').addEventListener('click', schliessen);
    lb.querySelector('.lb-prev').addEventListener('click', function () { zeigen(index - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { zeigen(index + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) schliessen(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') zeigen(index - 1);
      if (e.key === 'ArrowRight') zeigen(index + 1);
      if (e.key === 'Escape') { e.preventDefault(); schliessen(); }
    });
    lb.addEventListener('close', aufraeumen); // falls der Dialog anders geschlossen wird
  }

  function schliessen() {
    if (lb.open) lb.close();
    aufraeumen();
  }

  // Seite wieder freigeben und Fokus zurück aufs angeklickte Foto; mehrfacher Aufruf schadet nicht.
  function aufraeumen() {
    document.body.style.overflow = '';
    if (bildschirm) bildschirm.inert = false;
    if (ausloeser) { ausloeser.focus(); ausloeser = null; }
  }

  function oeffnen() {
    if (rahmen) {
      if (bildschirm) bildschirm.inert = true;
      lb.show();
      lb.querySelector('.lb-close').focus();
    } else {
      lb.showModal();
    }
  }

  function zeigen(i) {
    index = (i + liste.length) % liste.length;
    lbImg.src = liste[index];
    lbImg.alt = titel + ', Bild ' + (index + 1);
    lbCount.textContent = (index + 1) + ' / ' + liste.length;
  }

  document.querySelectorAll('.gallery').forEach(function (galerie) {
    var shots = Array.prototype.slice.call(galerie.querySelectorAll('.shot'));
    var quellen = shots.map(function (s) { return s.getAttribute('data-full'); });
    shots.forEach(function (shot, n) {
      shot.addEventListener('click', function () {
        if (!lb) bauen();
        liste = quellen;
        titel = galerie.getAttribute('data-title') || '';
        ausloeser = shot;
        document.body.style.overflow = 'hidden';
        oeffnen();
        zeigen(n);
      });
    });
  });
})();


/* Hinweis-Fenster zum Release in Halle: einmal pro Sitzung, nur bis zum Veranstaltungstag */
(function () {
  'use strict';
  if (new Date() >= new Date(2026, 11, 6)) return;
  if (/widerruf|impressum|404/.test(location.pathname)) return;
  try { if (sessionStorage.getItem('release-halle-gesehen')) return; } catch (e) {}
  var d = document.createElement('dialog');
  d.className = 'popup';
  d.setAttribute('aria-labelledby', 'popup-titel');
  d.innerHTML =
    '<p class="popup-eyebrow">BELLA triste #76 &times; hæßlig-magazin #5</p>' +
    '<h2 id="popup-titel">Release in Halle</h2>' +
    '<p class="popup-big">Sa, 05.12.<br>19 Uhr</p>' +
    '<p>Offspace, Berliner Str. 243, Halle (Saale)<br>Lesungen, Musik &amp; Heartbreak-Karaoke<br>Eintritt frei</p>' +
    '<p class="popup-buttons"><a class="button" href="' + (document.querySelector('#release-halle') ? '#release-halle' : 'index.html#release-halle') + '">Mehr Infos</a>' +
    '<button type="button" class="button button-line popup-close">Schlie\u00dfen</button></p>';
  function zu() {
    try { sessionStorage.setItem('release-halle-gesehen', '1'); } catch (e) {}
    if (d.open) d.close();
  }
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('a') || e.target.closest('.popup-close')) zu(); });
  d.addEventListener('close', function () { try { sessionStorage.setItem('release-halle-gesehen', '1'); } catch (e) {} });
  document.body.appendChild(d);
  setTimeout(function () { if (!document.querySelector('dialog[open]')) d.showModal(); }, 900);
})();
