import { useState } from "react";

const prayers = [
  { name: "Fajr", time: "05:42", state: "done", icon: "☾" },
  { name: "Sunrise", time: "07:06", state: "soon", icon: "☀" },
  { name: "Dhuhr", time: "11:42", state: "next", icon: "◐" },
  { name: "Asr", time: "14:02", state: "", icon: "◒" },
  { name: "Maghrib", time: "16:20", state: "", icon: "◓" },
  { name: "Isha", time: "17:45", state: "", icon: "☾" },
];

const verses = [
  { arabic: "وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥ", translation: "And whoever relies upon Allah — then He is sufficient for them.", source: "Qur'an 65:3" },
  { arabic: "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا", translation: "Indeed, with hardship comes ease.", source: "Qur'an 94:6" },
];

export default function App() {
  const [tasbeeh, setTasbeeh] = useState(33);
  const [prayed, setPrayed] = useState<string[]>(["Fajr"]);
  const [verse, setVerse] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const togglePrayer = (name: string) => setPrayed((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);

  return (
    <div className="app-shell">
      <header className="topbar"><a className="brand" href="#home"><span className="brand-mark">✦</span><span>imaan<span>rising</span></span></a><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button><nav className={menuOpen ? "nav open" : "nav"}><a className="active" href="#today">Today</a><a href="#prayer">Prayer</a><a href="#quran">Qur'an</a><a href="#more">More</a></nav><button className="profile" aria-label="Your profile">A</button></header>
      <main id="home">
        <section className="welcome" id="today"><div><p className="overline">TUESDAY, 24 DECEMBER</p><h1>As-salamu alaykum, <em>Amal.</em></h1><p className="intro">A little intention, a little presence. Your day is already full of openings for good.</p></div><div className="streak-card"><span className="streak-icon">✺</span><div><strong>12 day streak</strong><small>Keep your light on</small></div></div></section>
        <section className="next-prayer" id="prayer"><div className="prayer-glow" /><div className="next-copy"><p className="overline light">UP NEXT · SKOPJE</p><h2>Dhuhr <span>in 01:24:08</span></h2><p>11:42 AM · Hanafi calculation</p></div><button className="reminder"><span>♧</span> Reminder on</button><div className="prayer-list">{prayers.map((prayer) => { const complete = prayed.includes(prayer.name); return <button key={prayer.name} className={`prayer-item ${prayer.state} ${complete ? "complete" : ""}`} onClick={() => togglePrayer(prayer.name)}><span className="prayer-symbol">{complete ? "✓" : prayer.icon}</span><span className="prayer-name">{prayer.name}</span><span className="prayer-time">{prayer.time}</span></button>; })}</div></section>
        <section className="content-grid">
          <article className="verse-card" id="quran"><div className="card-heading"><p className="overline">A VERSE FOR TODAY</p><button onClick={() => setVerse((verse + 1) % verses.length)} aria-label="Show another verse">↻</button></div><p className="arabic">{verses[verse].arabic}</p><p className="translation">“{verses[verse].translation}”</p><p className="source">{verses[verse].source}</p><div className="ornament">❋</div></article>
          <article className="tasbeeh-card"><p className="overline">DHIKR MOMENT</p><div className="tasbeeh-body"><button className="counter" onClick={() => setTasbeeh((tasbeeh + 1) % 100)} aria-label="Increase tasbeeh count"><span>{tasbeeh}</span><small>tap to count</small></button><div><h3>SubhanAllah</h3><p>Glory be to Allah</p><div className="progress"><i style={{ width: `${tasbeeh}%` }} /></div><small>{tasbeeh} of 100</small></div></div></article>
          <article className="journey-card" id="more"><div><p className="overline">YOUR JOURNEY</p><h3>Small steps, lasting light.</h3><p className="muted">You’ve shown up 5 times this week.</p></div><div className="week"><span className="filled">M</span><span className="filled">T</span><span className="filled">W</span><span className="today">T</span><span>F</span><span>S</span><span>S</span></div></article>
          <article className="continue-card"><div className="book-icon">۞</div><div><p className="overline">CONTINUE READING</p><h3>Al-Baqarah</h3><p className="muted">Ayah 21 of 286</p></div><button className="read-button">Read</button></article>
        </section>
      </main><footer>Made for a more present day <span>✦</span></footer>
    </div>
  );
}
