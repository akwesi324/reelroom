'use client';

import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import { toggleTrailer, useKept } from '@/lib/store';
import type { Story, Trailer } from './feeds';
import { TrailerCard } from './TrailerCard';

type Tab = 'trailers' | 'news' | 'dates';
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const long = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** One all-day calendar entry, written as an .ics file in the browser. Nothing is sent anywhere. */
function addToCalendar(title: string, date: string, link: string) {
  const esc = (s: string) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
  const d = date.replace(/-/g, ''), next = new Date(Date.parse(date + 'T00:00:00Z') + 86400e3).toISOString().slice(0, 10).replace(/-/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ReelRoom//Upcoming//EN', 'BEGIN:VEVENT', `UID:${d}-${Math.random().toString(36).slice(2)}@reelroom`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(title.slice(0, 150))}`, `DESCRIPTION:${esc('Release date found by ReelRoom Upcoming. Check before you go: ' + link)}`, `URL:${link}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${title.replace(/[^\w]+/g, '-').slice(0, 50).replace(/-$/, '')}.ics` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Upcoming({ trailers, stories, studios }: { trailers: Trailer[]; stories: Story[]; studios: string[] }) {
  const [tab, setTab] = useState<Tab>('trailers');
  const [studio, setStudio] = useState('');
  const k = useKept();
  const shown = studio ? trailers.filter((t) => t.studio === studio) : trailers;
  const dates = useMemo(() => [
    ...trailers.filter((t) => t.opens).map((t) => ({ key: 't' + t.id, title: t.title, by: t.studio, opens: t.opens!, link: `https://www.youtube.com/watch?v=${t.id}` })),
    ...stories.filter((s) => s.opens).map((s) => ({ key: 's' + s.link, title: s.title, by: s.source, opens: s.opens!, link: s.link })),
  ].sort((a, b) => a.opens.localeCompare(b.opens)), [trailers, stories]);
  const tabs: [Tab, string, number][] = [['trailers', 'New trailers', trailers.length], ['news', 'On the way', stories.length], ['dates', 'Release dates', dates.length]];

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Upcoming">{tabs.map(([id, label, n]) => (
        <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls="up-panel" onClick={() => setTab(id)}>{label} <span className="dim">{n}</span></button>))}</div>
      <div id="up-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'trailers' && <>
          <div className="filters" role="group" aria-label="Studio">{['', ...studios.filter((s) => trailers.some((t) => t.studio === s))].map((s) => (
            <button key={s || 'all'} type="button" aria-pressed={studio === s} onClick={() => setStudio(s)}>{s || 'All studios'}</button>))}</div>
          {shown.length ? <ul className="trailers">{shown.map((t) => { const saved = k.trailers.some((x) => x.id === t.id); return (
            <li key={t.id}><TrailerCard {...t} when={day(t.at)} />
              <div className="row-actions"><button type="button" className="link" aria-pressed={saved} onClick={() => toggleTrailer({ id: t.id, title: t.title, studio: t.studio, at: t.at })}><Icon name={saved ? 'saved' : 'save'} />{saved ? 'Saved' : 'Save'}</button>
                {t.opens && <button type="button" className="link" onClick={() => addToCalendar(t.title, t.opens!, `https://www.youtube.com/watch?v=${t.id}`)}><Icon name="calendar" />{long(t.opens)}</button>}</div></li>); })}</ul>
            : <p className="empty">No new trailers in the last three weeks. Check back soon.</p>}</>}
        {tab === 'news' && (stories.length ? <ul className="news">{stories.map((s) => (
          <li key={s.link}>
            <a href={s.link} target="_blank" rel="noopener noreferrer nofollow"><b>{s.title}</b></a>
            {s.snippet && <p>{s.snippet}</p>}
            <p className="dim">{s.source} · <time dateTime={s.at}>{day(s.at)}</time> · <a href={s.link} target="_blank" rel="noopener noreferrer nofollow">Read it on {s.source}<span className="sr"> (opens a new tab)</span></a>
              {s.opens && <> · <button type="button" className="link" onClick={() => addToCalendar(s.title, s.opens!, s.link)}><Icon name="calendar" />{long(s.opens)}</button></>}</p>
          </li>))}</ul>
          : <p className="empty">The film news sites aren&rsquo;t answering right now. This page will fill again on its next check.</p>)}
        {tab === 'dates' && (dates.length ? <ol className="dates">{dates.map((d) => (
          <li key={d.key}><time dateTime={d.opens}>{long(d.opens)}</time><span><a href={d.link} target="_blank" rel="noopener noreferrer nofollow">{d.title}</a><span className="dim"> · {d.by}</span></span>
            <button type="button" className="btn line small" onClick={() => addToCalendar(d.title, d.opens, d.link)}><Icon name="calendar" />Add to calendar</button></li>))}</ol>
          : <p className="empty">No release dates in this week&rsquo;s trailers and headlines yet. Dates appear here as soon as a studio or trade site names one.</p>)}
      </div>
    </>
  );
}
