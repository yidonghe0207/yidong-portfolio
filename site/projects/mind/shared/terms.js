/* Shared terms for the MIND idea prototypes (idea 1 field, idea 2 particles, idea 3 reading line).
   Fictional terms written for a design prototype, modeled on clauses common in real agreements.
   stake: how much the clause costs you, 0 (routine) to 3 (severe).
   [[n:phrase]] marks a phrase by importance, 1 (notable) to 3 (severe). Sizes, colors and timings scale with it.
   consent: a first-person line the user can choose to give, used by idea 2. */
window.MIND_TERMS = [
  { t: 'Agreement to these Terms', stake: 0,
    text: 'These Terms of Service (“Terms”) govern your access to and use of the mind applications, websites and related services (the “Service”). By creating an account, [[1:clicking “Agree,”]] or otherwise using the Service, you acknowledge that you have read, understood and [[2:agree to be bound]] by these Terms and by our Privacy Policy, which is incorporated herein by reference. If you do not agree, you may not use the Service.' },
  { t: 'Eligibility and accounts', stake: 0,
    text: 'You must be at least the age of digital consent in your country of residence to use the Service. You agree to provide accurate, current and complete information when creating an account. You are responsible for safeguarding your credentials and for [[1:all activities that occur under your account]], whether or not authorized by you.' },
  { t: 'Location data', stake: 3, consent: 'Keep where I’ve been.',
    text: 'If you enable location-based features, you authorize mind to collect, process and store [[3:precise geolocation]] information from your device, including when the Service is running [[3:in the background]], together with associated timestamps, Wi-Fi and Bluetooth signals and [[2:inferred places of significance]] (such as [[2:home, work or school]]). Location history may be retained for as long as reasonably necessary to provide and improve the Service, [[2:or longer]] where permitted by applicable law.' },
  { t: 'Your content', stake: 3, consent: 'Use what I post, forever.',
    text: 'You retain ownership of the content you submit. By submitting content, you grant mind and its affiliates a non-exclusive, [[2:transferable, sub-licensable]], royalty-free, [[1:worldwide]], [[3:perpetual and irrevocable]] license to host, store, reproduce, modify, adapt, create derivative works from, publicly display and distribute such content in any media now known or later developed. This license [[3:survives the deletion of your content]] or the termination of your account.' },
  { t: 'Improving our models', stake: 3, consent: 'Train AI on me.',
    text: 'You acknowledge and agree that mind may use content you submit, information about your interactions with the Service, and [[2:inferences]] derived therefrom to research, develop, [[3:train]], evaluate and improve machine learning models and other products and services, including those offered by our [[2:affiliates and partners]].' },
  { t: 'Sharing with partners', stake: 3, consent: 'Pass on what you know about me.',
    text: 'We may disclose personal information, including device identifiers, approximate and [[2:precise location]], [[2:inferred interests]] and audience segments, to advertising partners, measurement providers, [[3:data brokers]] and other third parties, for purposes including interest-based advertising and the development of their own products. Such third parties’ use of your information is [[2:governed by their own policies]].' },
  { t: 'How you use mind', stake: 2, consent: 'Record every pause.',
    text: 'To operate, personalize and secure the Service, mind automatically collects information about your activity, including the content you view, the [[1:duration and frequency of views]], scrolling behavior, [[2:pauses, cursor and touch movement]], the accounts you interact with, and the time, place and device from which you access the Service.' },
  { t: 'Acceptable use', stake: 0,
    text: 'You agree not to (a) use the Service in violation of any applicable law; (b) access the Service by any means other than the interfaces we provide; (c) scrape or collect data from the Service using automated means; (d) interfere with the integrity or performance of the Service; or (e) impersonate any person or entity. We may take any action we deem appropriate in response to suspected violations, including removing content and [[1:suspending accounts]].' },
  { t: 'Subscriptions and payments', stake: 1,
    text: 'Certain features may be offered for a fee. If you purchase a subscription, you authorize us to charge the applicable fees to your payment method on a recurring basis until you cancel. Subscriptions [[2:renew automatically]] at the then-current rate unless cancelled at least twenty-four hours before the end of the billing period. Except where required by law, payments are [[2:non-refundable]].' },
  { t: 'Intellectual property', stake: 0,
    text: 'The Service, including its software, design, text, graphics and logos, is owned by or licensed to mind. Subject to your compliance with these Terms, we grant you a limited, [[1:revocable]], non-exclusive, non-transferable license to use the Service for your personal, non-commercial use. All rights not expressly granted are reserved.' },
  { t: 'Changes to these Terms', stake: 2, consent: 'Change the rules without asking me.',
    text: 'We may revise these Terms from time to time [[3:in our sole discretion]]. Revised Terms become effective when posted. By [[2:continuing to access or use the Service]] after revisions become effective, you agree to be bound by the revised Terms.' },
  { t: 'Disputes', stake: 3, consent: 'I give up my right to sue.',
    text: 'You and mind agree that any dispute arising out of these Terms or the Service will be resolved exclusively through final and binding individual [[2:arbitration]], and not in a court of law. You [[3:waive any right to a jury trial]] and to participate in any [[3:class action]] or representative proceeding. You may opt out of this provision by written notice within [[2:thirty (30) days]] of first accepting these Terms.' },
  { t: 'Ending your account', stake: 2, consent: 'Keep copies after I leave.',
    text: 'You may delete your account at any time. Following deletion, mind may retain information as required by law, to resolve disputes, enforce our agreements, or for other [[2:legitimate business purposes]], and [[3:residual copies may persist]] in backup and archival systems for a period of time.' },
  { t: 'Disclaimers and limitation of liability', stake: 1,
    text: 'THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE,” WITHOUT WARRANTIES OF ANY KIND. TO THE MAXIMUM EXTENT PERMITTED BY LAW, MIND SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL OR CONSEQUENTIAL DAMAGES, AND IN NO EVENT SHALL OUR AGGREGATE LIABILITY EXCEED [[2:ONE HUNDRED U.S. DOLLARS (US $100)]].' },
  { t: 'General', stake: 0,
    text: 'These Terms constitute the entire agreement between you and mind regarding the Service. If any provision is held invalid, the remaining provisions will remain in full force. You may not assign these Terms without our prior written consent; [[1:we may assign them without restriction]]. These Terms are governed by the laws of the State of Delaware.' },
];

/* Turn [[n:phrase]] into <span class="k" data-lv="n">phrase</span>; everything else is escaped. */
window.mindMarkup = function (text) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let out = '', i = 0;
  const re = /\[\[(\d):([^\]]+)\]\]/g;
  let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(i, m.index));
    out += `<span class="k" data-lv="${m[1]}">${esc(m[2])}</span>`;
    i = m.index + m[0].length;
  }
  return out + esc(text.slice(i));
};
