// Configurazione centrale e segnaposti facili da personalizzare

export const APP_CONFIG = {
  // Inserisci qui il tuo numero di telefono in formato internazionale (senza + o spazi)
  // Esempio: '393331234567'
  WHATSAPP_NUMBER: '39XXXXXXXXXX',

  WHATSAPP_FORGOT_TEXT:
    'Ciao Carlo, sono smemorata e non mi ricordo neanche quando ci siamo conosciuti, aiutami',

  // Password iniziale (data in cui vi siete conosciuti: 16 settembre 2021)
  GATE_PIN: '160921',

  // PIN rapido per sbloccare la modalità Admin (oltre alla pressione lunga di 3 secondi)
  ADMIN_PIN: '0402',

  // Data di inizio amicizia (16 settembre 2021)
  MET_DATE_ISO: '2021-09-16T00:00:00',

  // Data di nascita di Giulia (4 febbraio 2011)
  BIRTH_DATE_ISO: '2011-02-04T12:00:00',

  // Immagine placeholder per il Gratta e Vinci (sostituibile con un URL o file in /public)
  SCRATCH_IMAGE_URL:
    'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80',
  SCRATCH_IMAGE_CAPTION:
    'Sorpresa! (Qui ci metteremo una tua foto epica appena me la mandi 😂)',

  // Foto Polaroid nella sezione iniziale (sostituibile con un URL o file in /public)
  POLAROID_IMAGE_URL:
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
  POLAROID_CAPTION: 'Dal 16.09.2021 — e ancora non ti sei stancata',
};
