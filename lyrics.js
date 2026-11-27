export function timestamp(value) {
  const match = /^(\d+):(\d{2})(?:[.:](\d{1,3}))?$/.exec(value);
  if (!match) return null;
  const fraction = match[3] ? Number(`0.${match[3]}`) : 0;
  return Number(match[1]) * 60 + Number(match[2]) + fraction;
}

export function parseLrc(source) {
  const lines = [];
  for (const raw of source.split(/\r?\n/)) {
    const lineTimes = [...raw.matchAll(/\[(\d+:\d{2}(?:[.:]\d{1,3})?)\]/g)].map(match => timestamp(match[1]));
    if (!lineTimes.length) continue;
    const body = raw.replace(/\[(\d+:\d{2}(?:[.:]\d{1,3})?)\]/g, '').trim();
    if (!body) continue;
    const tags = [...body.matchAll(/<(\d+:\d{2}(?:[.:]\d{1,3})?)>/g)];
    const words = tags.map((tag, index) => ({
      time: timestamp(tag[1]),
      text: body.slice(tag.index + tag[0].length, tags[index + 1]?.index ?? body.length).trim()
    })).filter(word => word.text);
    for (const time of lineTimes) lines.push({ time, text: body.replace(/<[^>]+>/g, '').trim(), words });
  }
  return lines.sort((a, b) => a.time - b.time);
}

export function activeAt(lines, time) {
  let lineIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time > time) break;
    lineIndex = i;
  }
  const line = lines[lineIndex];
  let wordIndex = -1;
  if (line) for (let i = 0; i < line.words.length; i++) {
    if (line.words[i].time > time) break;
    wordIndex = i;
  }
  return { lineIndex, wordIndex };
}
