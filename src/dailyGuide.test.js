import { driveFile, readGuideDelta, referenceText, supplementGuide, openGuideOnLoad } from './dailyGuide';

const url = 'https://drive.google.com/file/d/exampleForTest/view';
const row = { production: [], milestones: [['day', '</script><img>']], distribution: '', note: '', access: '' };
const sample = { htmlSha: 'digest', links: { 'a.md': url }, texts: { fr: row, de: row, en: row } };
const txt = value => '# Text\n<!-- m3s-guide-v1 ' + JSON.stringify(value) + ' -->\n';
const dialog = '<body><dialog id="v4RefDialog"></dialog></body>';

it('only consumes a companion bound to the verified HTML and linked to exact Drive viewers', () => {
  expect(referenceText(txt(sample))).toBe('# Text\n');
  expect(readGuideDelta(txt(sample), 'other')).toBeNull();
  expect(readGuideDelta(txt({ ...sample, texts: {} }), 'digest')).toBeNull();
  for (const bad of ['javascript:void(0)', url + '?x', url.replace('.com', '.com.example.org')]) {
    expect(driveFile(bad)).toBe(false);
    expect(readGuideDelta(txt({ ...sample, links: { a: bad } }), 'digest')).toBeNull();
  }
});

it('supplements once, escapes source strings, and opens the existing dialog only on request', () => {
  const delta = readGuideDelta(txt(sample), 'digest');
  expect(delta).toBeTruthy();
  const html = supplementGuide(dialog, delta);
  expect(html).not.toContain('</script><img>');
  expect(html).toContain('m3s-guide-switch');
  expect(supplementGuide(html, delta)).toBe(html);
  expect(supplementGuide(dialog, null)).toBe(dialog);
  expect(html).not.toContain('guide.showModal()');
  expect(openGuideOnLoad(html)).toContain('guide.showModal()');
});
