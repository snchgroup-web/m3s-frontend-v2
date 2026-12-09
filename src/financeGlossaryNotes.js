// Reading notes for the existing Finance terms. Definition text and approval status live in glossaryContext.
export const financeGlossaryNotes = {
  'FIN-MONTANT-RECU': {
    relatedIds: ['FIN-MONTANT-ENVOYE', 'FIN-FRAIS-TRANSACTION', 'FIN-MONTANT-TOTAL-DEBITE', 'FIN-TAUX-CHANGE-APPLIQUE'],
    FR: {
      context: "Lors du rapprochement d’un transfert, relever le montant confirmé pour le bénéficiaire, avec la date et la devise de réception.",
      aliases: "Total reçu (libellé du formulaire de recettes)",
      example: "Exemple fictif. Le payeur envoie 100 CHF et paie 5 CHF de frais. Si le reçu confirme 70 000 CFA remis au bénéficiaire, le montant reçu est de 70 000 CFA et le total débité de 105 CHF.",
      avoid: "Convertir le total débité, frais compris, pour en déduire ce que le bénéficiaire a reçu.",
      locations: "Finances → Recettes, champ « Total reçu », pour un encaissement. Pour un transfert, consulter aussi le reçu du prestataire.",
    },
    EN: {
      context: "When reconciling a transfer, record the amount confirmed for the beneficiary, its date and the receiving currency.",
      aliases: "Total received (income form label)",
      example: "Illustrative example. The sender transfers CHF 100 and pays CHF 5 in fees. If the receipt confirms delivery of CFA 70,000, the amount received is CFA 70,000 and the total debited is CHF 105.",
      avoid: "Converting the total debited, including fees, to infer the beneficiary’s payout.",
      locations: "Finance → Income, “Total received” field for an incoming payment. For a transfer, also check the provider’s receipt.",
    },
    DE: {
      context: "Beim Abgleich einer Überweisung den für den Empfänger bestätigten Betrag mit Datum und Empfangswährung erfassen.",
      aliases: "Erhaltener Gesamtbetrag (Bezeichnung im Einnahmenformular)",
      example: "Fiktives Beispiel. Der Absender überweist 100 CHF und zahlt 5 CHF Gebühren. Bestätigt der Beleg eine Auszahlung von 70 000 CFA, beträgt der erhaltene Betrag 70 000 CFA und die Gesamtbelastung 105 CHF.",
      avoid: "Die Gesamtbelastung einschliesslich Gebühren umrechnen, um daraus den Auszahlungsbetrag abzuleiten.",
      locations: "Finanzen → Einnahmen, Feld «Erhaltener Gesamtbetrag» bei einem Zahlungseingang. Bei einer Überweisung auch den Beleg des Dienstleisters prüfen.",
    },
  },
  'FIN-MONTANT-ENVOYE': {
    relatedIds: ['FIN-MONTANT-RECU', 'FIN-FRAIS-TRANSACTION', 'FIN-MONTANT-TOTAL-DEBITE'],
    FR: {
      context: "Lire sur le reçu le principal confié au prestataire, dans la devise d’envoi.",
      example: "Pour un envoi fictif de 100 CHF avec 5 CHF de frais séparés, le montant envoyé est de 100 CHF.",
      avoid: "Inclure les frais séparés dans le principal.",
    },
    EN: {
      context: "Read the principal in the sending currency on the provider’s receipt.",
      example: "For a sample transfer of CHF 100 with CHF 5 in separate fees, the amount sent is CHF 100.",
      avoid: "Including separate fees in the principal.",
    },
    DE: {
      context: "Den überwiesenen Hauptbetrag in der Sendewährung vom Beleg ablesen.",
      example: "Bei einer fiktiven Überweisung von 100 CHF mit 5 CHF gesonderten Gebühren beträgt der gesendete Betrag 100 CHF.",
      avoid: "Gesonderte Gebühren zum Hauptbetrag zählen.",
    },
  },
  'FIN-FRAIS-TRANSACTION': {
    relatedIds: ['FIN-MONTANT-ENVOYE', 'FIN-MONTANT-TOTAL-DEBITE', 'FIN-JUSTIFICATIF-FINANCIER'],
    FR: {
      context: "Identifier sur le justificatif le coût facturé par le prestataire pour cette opération.",
      example: "Pour un envoi fictif de 100 CHF facturé 105 CHF, la ligne « frais » indique 5 CHF.",
      avoid: "Classer un écart de change inexpliqué parmi les frais.",
    },
    EN: {
      context: "Identify the fee charged for this transaction on the supporting document.",
      example: "For a sample CHF 100 transfer charged at CHF 105, the fee line shows CHF 5.",
      avoid: "Treating an unexplained exchange difference as a fee.",
    },
    DE: {
      context: "Auf dem Beleg die vom Dienstleister für diesen Vorgang berechneten Gebühren ermitteln.",
      example: "Bei einer fiktiven Überweisung von 100 CHF mit einer Belastung von 105 CHF weist die Gebührenzeile 5 CHF aus.",
      avoid: "Eine ungeklärte Kursdifferenz als Gebühr verbuchen.",
    },
  },
  'FIN-MONTANT-TOTAL-DEBITE': {
    relatedIds: ['FIN-MONTANT-ENVOYE', 'FIN-FRAIS-TRANSACTION', 'FIN-MONTANT-RECU'],
    FR: {
      context: "Rapprocher le total payé du reçu ou du relevé du payeur, dans la devise de débit.",
      example: "100 CHF de principal et 5 CHF de frais prélevés ensemble donnent un débit de 105 CHF.",
      avoid: "Ajouter une seconde fois des frais déjà inclus dans le total.",
    },
    EN: {
      context: "Reconcile the total paid with the payer’s receipt or statement in the debit currency.",
      example: "CHF 100 in principal and CHF 5 in fees charged together give a total debit of CHF 105.",
      avoid: "Adding a fee that is already included in the total a second time.",
    },
    DE: {
      context: "Die Gesamtbelastung in der Belastungswährung mit der Quittung oder dem Auszug des Zahlers abgleichen.",
      example: "100 CHF Hauptbetrag und 5 CHF gemeinsam belastete Gebühren ergeben 105 CHF Gesamtbelastung.",
      avoid: "Im Gesamtbetrag enthaltene Gebühren erneut addieren.",
    },
  },
  'FIN-TAUX-CHANGE-APPLIQUE': {
    relatedIds: ['FIN-MONTANT-ENVOYE', 'FIN-MONTANT-RECU', 'FIN-FRAIS-TRANSACTION'],
    FR: {
      context: "Vérifier la conversion sur le reçu du transfert en identifiant les deux devises et le sens du taux.",
      example: "Exemple fictif. Pour 100 CHF de principal convertis en 70 000 CFA, le taux de l’opération est de 700 CFA pour 1 CHF.",
      avoid: "Remplacer le taux du reçu par un taux indicatif du jour.",
    },
    EN: {
      context: "Check the conversion on the transfer receipt, including both currencies and the direction of the rate.",
      example: "Illustrative example. A principal of CHF 100 converted to CFA 70,000 gives a transaction rate of CFA 700 per CHF.",
      avoid: "Substituting a daily indicative rate for the rate on the receipt.",
    },
    DE: {
      context: "Die Umrechnung auf dem Überweisungsbeleg anhand beider Währungen und der Kursrichtung prüfen.",
      example: "Fiktives Beispiel. Bei 100 CHF Hauptbetrag und 70 000 CFA Auszahlungsbetrag beträgt der Transaktionskurs 700 CFA je CHF.",
      avoid: "Den Kurs auf dem Beleg durch einen indikativen Tageskurs ersetzen.",
    },
  },
  'FIN-ECRITURE-FINANCIERE': {
    relatedIds: ['FIN-JUSTIFICATIF-FINANCIER', 'DATA-RELATION-REFERENTIELLE'],
    FR: {
      context: "Relier la ligne de recette ou de dépense à sa pièce et vérifier sa date, son montant et sa devise.",
      avoid: "Prendre la présence d’une écriture pour une confirmation bancaire.",
    },
    EN: {
      context: "Link an income or expense entry to its evidence and check the date, amount and currency.",
      avoid: "Treating an entry as bank confirmation.",
    },
    DE: {
      context: "Einen Einnahmen- oder Ausgabeneintrag mit seinem Beleg verknüpfen und Datum, Betrag und Währung prüfen.",
      avoid: "Einen Eintrag mit einer Bankbestätigung gleichsetzen.",
    },
  },
  'FIN-AGREGAT-GLOBAL': {
    relatedIds: ['FIN-EXTRAIT-CHARGE', 'FIN-ECRITURE-FINANCIERE'],
    FR: {
      context: "Vérifier le périmètre couvert par la source du total affiché.",
      avoid: "Additionner uniquement les lignes visibles pour annoncer le total de toutes les dépenses.",
    },
    EN: {
      context: "Check the scope covered by the source of the displayed total.",
      avoid: "Adding only visible rows and presenting the sum as total expenditure.",
    },
    DE: {
      context: "Den Umfang der Datenquelle für die angezeigte Summe prüfen.",
      avoid: "Nur sichtbare Zeilen addieren und die Summe als Gesamtausgaben ausweisen.",
    },
  },
  'FIN-EXTRAIT-CHARGE': {
    relatedIds: ['FIN-AGREGAT-GLOBAL', 'FIN-ECRITURE-FINANCIERE'],
    FR: {
      context: "Lire les filtres et la pagination avant d’interpréter le sous-total affiché.",
      example: "La somme d’une page filtrée de dépenses décrit les lignes de cette page.",
    },
    EN: {
      context: "Check filters and pagination before interpreting the displayed subtotal.",
      example: "The sum of a filtered expense page covers the rows on that page.",
    },
    DE: {
      context: "Filter und Seitenauswahl prüfen, bevor die angezeigte Teilsumme interpretiert wird.",
      example: "Die Summe einer gefilterten Ausgabenseite umfasst die Zeilen dieser Seite.",
    },
  },
  'DATA-RELATION-REFERENTIELLE': {
    relatedIds: ['FIN-ECRITURE-FINANCIERE', 'FIN-JUSTIFICATIF-FINANCIER'],
    FR: {
      context: "Lors du rattachement d’une pièce GED, vérifier les identifiants de la pièce et de l’écriture concernée.",
      avoid: "Conclure à un rattachement sur la seule ressemblance des noms de fichiers.",
    },
    EN: {
      context: "When linking a document, verify the document and entry identifiers.",
      avoid: "Inferring a link solely from similar filenames.",
    },
    DE: {
      context: "Beim Verknüpfen eines Dokuments die Kennungen des Dokuments und des Eintrags prüfen.",
      avoid: "Allein aus ähnlichen Dateinamen auf eine Verknüpfung schliessen.",
    },
  },
  'FIN-JUSTIFICATIF-FINANCIER': {
    relatedIds: ['FIN-ECRITURE-FINANCIERE', 'DATA-RELATION-REFERENTIELLE'],
    FR: {
      context: "Pour rapprocher une opération, relever la provenance et la date de la pièce, puis retrouver l’écriture correspondante.",
      example: "Un reçu de transfert sert à vérifier la référence, les montants et les devises de l’opération.",
    },
    EN: {
      context: "To reconcile a transaction, check the source and date of the evidence, then locate the matching entry.",
      example: "A transfer receipt identifies the reference, amounts and currencies to check.",
    },
    DE: {
      context: "Zum Abgleich eines Vorgangs Herkunft und Datum des Belegs prüfen und den zugehörigen Eintrag ermitteln.",
      example: "Auf einem Überweisungsbeleg lassen sich Referenz, Beträge und Währungen prüfen.",
    },
  },
};
