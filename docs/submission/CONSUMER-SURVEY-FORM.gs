/**
 * Team Forager · SEVA 2026 — consumer honey survey (about 2 minutes, 13 questions).
 *
 * Builds the Google Form for you instead of typing every question by hand:
 *   1. Open https://script.google.com and click "New project".
 *   2. Delete the sample code, paste this whole file, and click Save.
 *   3. Choose createConsumerSurvey in the function dropdown and click Run.
 *   4. Approve the permission prompt (it only creates a form in your Drive).
 *   5. Open "Execution log": it prints the link to share and the link to edit.
 *
 * Questions run from neutral to specific (trust is asked before adulteration is
 * mentioned) so earlier questions don't steer later answers. No names, emails or
 * phone numbers are collected.
 */
function createConsumerSurvey() {
  const form = FormApp.create('Honey purity & trust — 2-minute survey (DTU student project)');
  form.setDescription(
    'We are students at Delhi Technological University building a prototype that lets honey buyers check ' +
    'where their honey came from and whether it passed a purity test. This survey is anonymous and takes about 2 minutes.\n\n' +
    'हम दिल्ली टेक्नोलॉजिकल यूनिवर्सिटी के छात्र हैं और एक ऐसा प्रोटोटाइप बना रहे हैं जिससे शहद खरीदने वाले जाँच सकें कि ' +
    'शहद कहाँ से आया और क्या वह शुद्धता जाँच में पास हुआ। यह सर्वे गुमनाम है और लगभग 2 मिनट लेगा।'
  );
  form.setProgressBar(true);
  form.setCollectEmail(false);
  form.setConfirmationMessage('Thank you! / धन्यवाद! Please share this form with your family and friends.');

  const choice = (title, hindi, choices, other) => {
    const item = form.addMultipleChoiceItem().setTitle(title).setHelpText(hindi).setChoiceValues(choices).setRequired(true);
    if (other) item.showOtherOption(true);
  };
  const boxes = (title, hindi, choices, other) => {
    const item = form.addCheckboxItem().setTitle(title).setHelpText(hindi).setChoiceValues(choices).setRequired(true);
    if (other) item.showOtherOption(true);
  };

  form.addSectionHeaderItem().setTitle('About you · आपके बारे में');
  choice('Your age group', 'आपकी उम्र', ['Under 18', '18–24', '25–40', '41–60', 'Above 60']);
  choice('Where do you live?', 'आप कहाँ रहते हैं?', ['Delhi NCR', 'Another city', 'Small town', 'Village']);

  form.addSectionHeaderItem().setTitle('Buying honey · शहद खरीदना');
  choice('How often does your household buy honey?', 'आपके घर में शहद कितनी बार खरीदा जाता है?',
    ['Every month or more often', 'Every few months', 'Rarely', 'Never']);
  boxes('Where do you usually buy it? (tick all that apply)', 'आप आमतौर पर शहद कहाँ से खरीदते हैं? (जितने लागू हों)',
    ['Supermarket or kirana store', 'Online / quick-commerce app', 'Khadi (KVIC) or government store',
     'Directly from a beekeeper or farmer', 'Organic or specialty store', 'We don\'t buy honey'], true);
  choice('How much do you usually pay for 500 g?', '500 ग्राम शहद के लिए आप आमतौर पर कितना देते हैं?',
    ['Under ₹150', '₹150–250', '₹250–400', 'Above ₹400', 'Don\'t know']);

  form.addSectionHeaderItem().setTitle('Trust · भरोसा');
  form.addScaleItem()
    .setTitle('How sure are you that the honey you buy is pure?')
    .setHelpText('आपको कितना भरोसा है कि आप जो शहद खरीदते हैं वह शुद्ध है?')
    .setBounds(1, 5).setLabels('Not sure at all', 'Completely sure').setRequired(true);
  boxes('How do you judge if honey is pure today? (tick all that apply)', 'आज आप कैसे तय करते हैं कि शहद शुद्ध है? (जितने लागू हों)',
    ['Brand name', 'Price', 'Label or certification (FSSAI, Agmark)', 'Home test (water, flame, thumb)', 'I don\'t check'], true);
  choice('Have you heard reports of honey in India being mixed with sugar syrup?', 'क्या आपने भारत में शहद में चीनी की चाशनी मिलाए जाने की खबरें सुनी हैं?',
    ['Yes', 'No']);
  choice('Have you ever bought honey that you later felt was fake or adulterated?', 'क्या आपने कभी ऐसा शहद खरीदा जो बाद में नकली या मिलावटी लगा?',
    ['Yes', 'No', 'Not sure']);

  form.addSectionHeaderItem().setTitle('Checking a jar · जार की जाँच');
  choice('If a jar had a QR code showing which beekeeper and region it came from, plus its lab purity report, would you scan it?',
    'अगर जार पर QR कोड हो जिससे पता चले कि शहद किस मधुमक्खी पालक और इलाके से आया, और उसकी लैब शुद्धता रिपोर्ट भी दिखे, तो क्या आप उसे स्कैन करेंगे?',
    ['Definitely', 'Probably', 'Probably not', 'No']);
  choice('Would you pay more for honey with a verified origin and lab report?', 'क्या आप प्रमाणित स्रोत और लैब रिपोर्ट वाले शहद के लिए ज़्यादा पैसे देंगे?',
    ['No extra', 'Up to 10% more', '10–25% more', 'More than 25% more']);
  boxes('What would make you trust that QR code? (tick all that apply)', 'आप उस QR कोड पर किस वजह से भरोसा करेंगे? (जितने लागू हों)',
    ['A government-recognised lab report', 'Beekeeper\'s name and village', 'A warning if the QR has been copied onto fake jars',
     'Brand reputation', 'Nothing would make me trust it'], true);
  choice('Would you buy directly from a verified beekeeper if ordering was easy (for example on WhatsApp)?',
    'अगर ऑर्डर करना आसान हो (जैसे WhatsApp पर), तो क्या आप सीधे प्रमाणित मधुमक्खी पालक से शहद खरीदेंगे?',
    ['Yes', 'Maybe', 'No']);

  form.addParagraphTextItem().setTitle('Anything else you want to tell us? (optional)').setHelpText('कुछ और बताना चाहें? (वैकल्पिक)');

  Logger.log('Share this link: ' + form.getPublishedUrl());
  Logger.log('Edit the form here: ' + form.getEditUrl());
}
