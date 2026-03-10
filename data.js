// ===== SHOP DATA & SVG ICONS =====

export const SHOP_ITEMS = [
  { id:'sidetable',  name:'Side Table',        cost:8,  icon:'sidetable',  category:'room',    desc:'A handy spot for placing items.',        pos:{bottom:'23%',right:'3%',w:54,h:48} },
  { id:'succulent',  name:'Succulent',         cost:5,  icon:'succulent',  category:'decor',   desc:'A tiny plant friend for the room.',      pos:{bottom:'27%',left:'18%',w:24,h:26}, requires:'sidetable' },
  { id:'plant',      name:'Potted Plant',      cost:8,  icon:'plant',      category:'decor',   desc:'A leafy companion full of life.',        pos:{bottom:'25%',left:'5%',w:44,h:62}, requires:'sidetable' },
  { id:'rug',        name:'Cozy Rug',          cost:10, icon:'rug',        category:'decor',   desc:'A soft rug under paw.',                  pos:null },
  { id:'lamp',       name:'Table Lamp',        cost:15, icon:'lamp',       category:'decor',   desc:'Warm glow for cozy evenings.',           pos:{bottom:'25%',right:'5%',w:46,h:70}, hasGlow:true, requires:'sidetable' },
  { id:'frame',      name:'Wall Art',          cost:18, icon:'frame',      category:'decor',   desc:'A little art to brighten the wall.',     pos:{bottom:'52%',left:'7%',w:36,h:32} },
  { id:'shelf',      name:'Bookshelf',         cost:28, icon:'shelf',      category:'room',    desc:'Fill the room with stories.',            pos:{bottom:'46%',right:'5%',w:42,h:44} },
  { id:'floorplant', name:'Floor Plant',       cost:30, icon:'floorplant', category:'decor',   desc:'A tall leafy friend in the corner.',     pos:{bottom:'25%',left:'2%',w:50,h:75} },
  { id:'cat',        name:'Sleeping Cat',      cost:35, icon:'cat',        category:'decor',   desc:'A lazy cat naps beside the koala.',      pos:{bottom:'23.5%',right:'22%',w:32,h:20} },
  { id:'curtains',   name:'Window Curtains',   cost:45, icon:'curtains',   category:'room',    desc:'Soft drapes to frame the view.',         pos:null },
  { id:'nightlamp',  name:'Night Lamp',        cost:55, icon:'nightlamp',  category:'decor',   desc:'A soft floor lamp for the night.',       pos:{bottom:'25%',right:'12%',w:36,h:60}, hasGlow:true },
  { id:'weather',    name:'Weather System',    cost:60, icon:'weather',    category:'special', desc:'Live weather on the window.',            pos:null },
  { id:'fireplace',  name:'Fireplace',         cost:80, icon:'fireplace',  category:'room',    desc:'Crackling warmth fills the room.',       pos:{bottom:'24%',left:'50%',w:70,h:55}, isFireplace:true },
];

export const FOCUS_REWARDS = [
  { id:'bonus5',  name:'+5 Min Bonus',  cost:40, desc:"Add 5 min to today's screen time goal.",  minutes:5 },
  { id:'bonus10', name:'+10 Min Bonus', cost:60, desc:"Add 10 min to today's screen time goal.", minutes:10 },
];

// ===== SVG ICON GENERATOR =====
export function itemSVG(icon, w, h) {
  const s = w || 40, t = h || 40;
  const cx = s / 2, cy = t / 2;

  const icons = {
    succulent: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="${cx-5}" y="${t-9}" width="10" height="9" rx="2" fill="#C4886B"/>
      <ellipse cx="${cx}" cy="${t-9}" rx="7" ry="4" fill="#7CB97A"/>
      <ellipse cx="${cx-2}" cy="${t-12}" rx="4" ry="5.5" fill="#8BC98A"/>
      <ellipse cx="${cx+2}" cy="${t-13}" rx="4" ry="5" fill="#6BAF6A"/>
      <ellipse cx="${cx}" cy="${t-15}" rx="3" ry="4" fill="#9ED99E"/>
    </svg>`,

    plant: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="${cx-7}" y="${t-17}" width="14" height="15" rx="3" fill="#C4886B" stroke="#A07050" stroke-width="1"/>
      <rect x="${cx-9}" y="${t-19}" width="18" height="4" rx="2" fill="#B07858"/>
      <path d="M${cx} ${t-20} Q${cx-8} ${t-36} ${cx-12} ${t-42}" stroke="#5A9A58" stroke-width="2" fill="none"/>
      <ellipse cx="${cx-12}" cy="${t-44}" rx="6" ry="5" fill="#7CB97A"/>
      <path d="M${cx} ${t-22} Q${cx+4} ${t-36} ${cx+11} ${t-44}" stroke="#5A9A58" stroke-width="2" fill="none"/>
      <ellipse cx="${cx+11}" cy="${t-46}" rx="7" ry="5" fill="#6BAF6A"/>
      <path d="M${cx} ${t-24} L${cx+1} ${t-38}" stroke="#5A9A58" stroke-width="1.8"/>
      <ellipse cx="${cx+1}" cy="${t-40}" rx="5" ry="5" fill="#8BC98A"/>
    </svg>`,

    floorplant: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="${cx-6}" y="${t-14}" width="12" height="13" rx="3" fill="#C4886B" stroke="#A07050" stroke-width="1"/>
      <rect x="${cx-8}" y="${t-17}" width="16" height="5" rx="2" fill="#B07858"/>
      <line x1="${cx}" y1="${t-18}" x2="${cx}" y2="12" stroke="#5A9A58" stroke-width="2"/>
      <ellipse cx="${cx-10}" cy="20" rx="12" ry="8" fill="#7CB97A" transform="rotate(-20 ${cx-10} 20)"/>
      <ellipse cx="${cx+10}" cy="16" rx="12" ry="7" fill="#6BAF6A" transform="rotate(20 ${cx+10} 16)"/>
      <ellipse cx="${cx-4}" cy="10" rx="10" ry="7" fill="#8BC98A" transform="rotate(-10 ${cx-4} 10)"/>
      <ellipse cx="${cx+4}" cy="8" rx="9" ry="6" fill="#7CB97A" transform="rotate(15 ${cx+4} 8)"/>
    </svg>`,

    rug: `<svg viewBox="0 0 120 40" width="120" height="40" fill="none">
      <ellipse cx="60" cy="20" rx="58" ry="18" fill="#E8DCC8"/>
      <ellipse cx="60" cy="20" rx="50" ry="14" fill="#DDD0BC"/>
      <ellipse cx="60" cy="20" rx="58" ry="18" stroke="#C4B498" stroke-width="2" fill="none"/>
      <ellipse cx="60" cy="20" rx="54" ry="16" stroke="#C4B498" stroke-width=".8" stroke-dasharray="3 2" fill="none"/>
      <ellipse cx="60" cy="20" rx="40" ry="11" stroke="#D0C0A4" stroke-width=".6" fill="none"/>
    </svg>`,

    lamp: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="${cx-3}" y="${t-13}" width="6" height="12" rx="1" fill="#A08260"/>
      <rect x="${cx-8}" y="${t-4}" width="16" height="4" rx="2" fill="#8E7658"/>
      <rect x="${cx-2}" y="18" width="4" height="${t-30}" fill="#A08260"/>
      <path d="M${cx-13} 20 L${cx+13} 20 L${cx+8} 4 L${cx-8} 4 Z" fill="#F8E8B0" stroke="#DCC880" stroke-width="1"/>
      <ellipse cx="${cx}" cy="4" rx="5" ry="2" fill="#F5E8C0"/>
      <ellipse cx="${cx}" cy="20" rx="11" ry="3" fill="#F0D890" opacity=".4"/>
    </svg>`,

    nightlamp: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="${cx-3}" y="${t-6}" width="6" height="6" rx="1" fill="#A08260"/>
      <rect x="${cx-7}" y="${t-9}" width="14" height="4" rx="2" fill="#8E7658"/>
      <rect x="${cx-2}" y="22" width="4" height="${t-30}" fill="#B89870"/>
      <path d="M${cx-10} 22 L${cx+10} 22 L${cx+6} 8 L${cx-6} 8 Z" fill="#FFF0C0" stroke="#E0D080" stroke-width="1"/>
      <ellipse cx="${cx}" cy="8" rx="4" ry="1.5" fill="#FFF0C0"/>
      <circle cx="${cx}" cy="18" r="3" fill="#F8E8A0"/>
    </svg>`,

    frame: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="2" y="2" width="${s-4}" height="${t-4}" rx="3" fill="#FFF8F0" stroke="#C4A870" stroke-width="2.5"/>
      <rect x="6" y="6" width="${s-12}" height="${t-12}" rx="1" fill="#E4F0FA"/>
      <circle cx="${cx}" cy="${cy-2}" r="5" fill="#F4C090"/>
      <path d="M${cx-8} ${cy+4} Q${cx-4} ${cy} ${cx} ${cy+3} Q${cx+4} ${cy+6} ${cx+8} ${cy+3}" stroke="#A0C8E0" stroke-width="1.2" fill="none"/>
    </svg>`,

    shelf: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="2" y="2" width="${s-4}" height="${t-4}" rx="2" fill="#D4BC9A" stroke="#A08260" stroke-width="1.5"/>
      <line x1="2" y1="${t/3}" x2="${s-2}" y2="${t/3}" stroke="#B89870" stroke-width="1.5"/>
      <line x1="2" y1="${t*2/3}" x2="${s-2}" y2="${t*2/3}" stroke="#B89870" stroke-width="1.5"/>
      <rect x="5" y="5" width="5" height="${t/3-8}" rx="1" fill="#7BAFD4"/>
      <rect x="12" y="7" width="4" height="${t/3-10}" rx="1" fill="#E8A0BF"/>
      <rect x="18" y="4" width="6" height="${t/3-7}" rx="1" fill="#7CB97A"/>
      <rect x="5" y="${t/3+3}" width="4" height="${t/3-8}" rx="1" fill="#F4C090"/>
      <rect x="11" y="${t/3+5}" width="5" height="${t/3-10}" rx="1" fill="#9BBFDA"/>
    </svg>`,

    sidetable: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="5" y="7" width="${s-10}" height="${t-18}" rx="3" fill="#C9A87C" stroke="#A08260" stroke-width="1"/>
      <rect x="5" y="7" width="${s-10}" height="4" rx="2" fill="#B8956A"/>
      <rect x="9" y="${t-11}" width="4" height="10" rx="1" fill="#A08260"/>
      <rect x="${s-13}" y="${t-11}" width="4" height="10" rx="1" fill="#A08260"/>
      <circle cx="${cx}" cy="14" r="3" fill="#F4E0C0" stroke="#C8A870" stroke-width="0.8"/>
    </svg>`,

    cat: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <ellipse cx="${cx}" cy="${cy+2}" rx="${cx-2}" ry="${cy-3}" fill="#F0C8A0"/>
      <ellipse cx="${cx}" cy="${cy+2}" rx="${cx-5}" ry="${cy-5}" fill="#E8BA90"/>
      <path d="M${cx-9} ${cy-3} L${cx-6} ${cy-8} L${cx-2} ${cy-3}" fill="#F0C8A0"/>
      <path d="M${cx+9} ${cy-3} L${cx+6} ${cy-8} L${cx+2} ${cy-3}" fill="#F0C8A0"/>
      <path d="M${cx-4} ${cy+1} Q${cx} ${cy-1} ${cx+4} ${cy+1}" stroke="#8B6050" stroke-width="0.8" fill="none"/>
      <ellipse cx="${cx-3}" cy="${cy-1}" rx="1.5" ry="0.8" fill="#5C4030"/>
      <ellipse cx="${cx+3}" cy="${cy-1}" rx="1.5" ry="0.8" fill="#5C4030"/>
    </svg>`,

    curtains: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="2" y="2" width="${s-4}" height="${t-4}" rx="3" fill="#E8D0DC" stroke="#C8A0B8" stroke-width="1.5"/>
      <line x1="${cx}" y1="2" x2="${cx}" y2="${t-2}" stroke="#C8A0B8" stroke-width="1.5"/>
      <path d="M6 8 Q10 18 8 28 Q6 38 10 ${t-6}" stroke="#D4B0C4" stroke-width="1" fill="none"/>
      <path d="M${s-6} 8 Q${s-10} 18 ${s-8} 28 Q${s-6} 38 ${s-10} ${t-6}" stroke="#D4B0C4" stroke-width="1" fill="none"/>
    </svg>`,

    weather: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <circle cx="${cx}" cy="${cy-4}" r="10" fill="#B8D4F0"/>
      <ellipse cx="${cx-6}" cy="${cy+2}" rx="10" ry="7" fill="#D0E4F8"/>
      <ellipse cx="${cx+6}" cy="${cy+2}" rx="10" ry="7" fill="#D0E4F8"/>
      <ellipse cx="${cx}" cy="${cy+4}" rx="14" ry="8" fill="#E0EEFF"/>
      <line x1="${cx-6}" y1="${cy+14}" x2="${cx-8}" y2="${cy+20}" stroke="#90B8E0" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy+14}" x2="${cx-2}" y2="${cy+20}" stroke="#90B8E0" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="${cx+6}" y1="${cy+14}" x2="${cx+4}" y2="${cy+20}" stroke="#90B8E0" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,

    fireplace: `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
      <rect x="4" y="${cy+4}" width="${s-8}" height="${t-cy-6}" rx="3" fill="#C4A070" stroke="#A08050" stroke-width="1.5"/>
      <rect x="8" y="${cy+8}" width="${s-16}" height="${t-cy-14}" rx="2" fill="#2A1808"/>
      <path d="M${cx-8} ${t-8} Q${cx-4} ${cy+12} ${cx} ${cy+8} Q${cx+4} ${cy+12} ${cx+8} ${t-8}" fill="#E8601A"/>
      <path d="M${cx-5} ${t-8} Q${cx-2} ${cy+16} ${cx} ${cy+12} Q${cx+2} ${cy+16} ${cx+5} ${t-8}" fill="#F49030"/>
      <path d="M${cx-3} ${t-8} Q${cx} ${cy+18} ${cx+3} ${t-8}" fill="#FFCC40"/>
      <rect x="4" y="${cy}" width="${s-8}" height="6" rx="2" fill="#B89060"/>
      <rect x="2" y="${cy-2}" width="${s-4}" height="6" rx="2" fill="#C8A070" stroke="#A08050" stroke-width="1"/>
    </svg>`,
  };

  return icons[icon] || `<svg viewBox="0 0 ${s} ${t}" width="${s}" height="${t}" fill="none">
    <rect x="4" y="4" width="${s-8}" height="${t-8}" rx="4" fill="#E0D0C0" stroke="#B0A090" stroke-width="1.5"/>
  </svg>`;
}

export function shopSVG(icon) {
  return itemSVG(icon, 32, 32);
}
