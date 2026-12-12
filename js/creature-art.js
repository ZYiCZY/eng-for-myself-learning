// Original lightweight vector creature emblems. Existing illustrated monsters are retained.
const forms={
 wisp:['#82cdb2','M100 125 Q63 90 91 51 Q111 19 104 8 Q164 45 142 79 Q181 105 132 145 Q103 166 83 141 Z','M104 94 Q118 61 120 48 Q145 83 126 116 Q114 132 104 94Z'],
 raven:['#a5a4d6','M42 81 Q59 24 117 61 L158 25 L144 74 L196 41 L165 111 L134 131 L139 155 L110 142 L92 155 L97 122 Q63 126 42 81Z','M44 80 L15 92 L49 104 L62 89Z'],
 mimic:['#d6ad60','M34 65 L186 65 L194 140 L26 140 Z M34 65 Q34 30 76 30 H144 Q186 30 186 65Z','M32 80 H188 L168 113 L151 83 L133 112 L112 83 L91 113 L72 83 L53 110 Z'],
 wolf:['#9cbbd1','M38 30 L83 57 L111 44 L148 57 L184 30 L170 95 L150 136 L112 158 L72 136 L52 95 Z','M86 117 L112 104 L138 117 L112 139 Z'],
 siren:['#76c7c7','M109 22 Q68 19 62 67 L39 115 Q78 99 78 144 L110 158 L144 144 Q144 99 183 115 L159 67 Q151 19 109 22 Z','M75 69 Q110 35 145 69 L134 110 L110 129 L86 110 Z M93 136 L110 152 L127 136Z'],
 minotaur:['#bc996d','M67 65 Q23 51 26 10 Q43 45 84 43 L110 38 L136 43 Q177 45 194 10 Q197 51 153 65 L163 109 L139 153 H81 L57 109Z','M83 114 Q110 99 137 114 L132 139 H88Z'],
 chimera:['#ca886c','M28 80 L12 34 L62 55 L84 90 L90 27 L113 8 L134 27 L139 90 L165 55 L210 34 L194 80 L170 111 L151 150 H69 L49 111 Z','M89 95 L112 78 L135 95 L126 125 L112 140 L98 125 Z'],
 phoenix:['#e5a05b','M110 44 Q67 32 15 6 L42 70 L14 51 L45 112 L85 122 L68 158 L110 139 L153 158 L135 122 L175 112 L206 51 L178 70 L205 6 Q154 32 110 44 Z','M110 20 Q140 45 119 75 L130 103 L110 129 L90 103 L101 75 Q80 45 110 20Z'],
 chronos:['#d3bb78','M70 24 H150 L173 53 V126 L150 153 H70 L47 126 V53Z','M110 45 A45 45 0 1 0 110 135 A45 45 0 1 0 110 45 M110 57 V90 L139 106'],
 sphinx:['#c9b37d','M30 133 L52 94 L61 37 L110 15 L160 37 L168 94 L190 133 L163 151 H57Z','M81 56 L139 56 L146 103 L110 124 L74 103 Z'],
 hydra:['#75b894','M65 151 Q42 123 67 94 L46 69 L16 56 L27 32 L56 39 L87 73 L92 47 L82 22 L107 9 L135 25 L126 49 L133 76 L165 37 L194 30 L207 54 L178 67 L151 95 Q176 126 153 151Z','M79 124 Q112 96 140 124 L122 145 H98Z'],
 oracle:['#bfa5df','M110 10 L180 81 L110 159 L40 81 Z','M53 82 Q110 34 167 82 Q110 129 53 82Z M110 64 A18 18 0 1 0 110 100 A18 18 0 1 0 110 64'],
 specter:['#a29aca','M110 16 Q60 16 49 71 L30 151 L76 132 L92 158 L110 136 L128 158 L144 132 L190 151 L171 71 Q160 16 110 16Z','M70 77 Q110 38 150 77 L137 115 L110 129 L83 115Z'],
 titan:['#c7a478','M59 15 H161 L180 56 L169 105 L150 157 H70 L51 105 L40 56 Z','M70 61 H150 L143 100 L127 100 L125 139 H95 L93 100 H77 Z']
};
export function creatureArt(id){
 if(['slime','gargoyle','dragon'].includes(id))return './assets/monsters/'+id+'.svg';
 const f=forms[id];if(!f)return './assets/monsters/slime.svg';
 const [color,outline,inner]=f;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 320 210"><defs><radialGradient id="g"><stop stop-color="'+color+'" stop-opacity=".38"/><stop offset="1" stop-color="#101d1b"/></radialGradient></defs><rect width="320" height="210" fill="url(#g)"/><circle cx="160" cy="100" r="84" fill="none" stroke="'+color+'" stroke-opacity=".38"/><circle cx="160" cy="100" r="73" fill="none" stroke="'+color+'" stroke-dasharray="3 8" opacity=".45"/><path d="M9 196 H311 M21 188 L299 188" stroke="'+color+'" opacity=".3"/><g transform="translate(50 17)"><path d="'+outline+'" fill="#172f2d" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round"/><path d="'+inner+'" fill="'+color+'" fill-opacity=".28" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M87 86 L99 89 M121 89 L133 86" stroke="#f8e6af" stroke-width="3" stroke-linecap="round"/></g><path d="M18 18 H47 M18 18 V47 M302 18 H273 M302 18 V47 M18 192 H47 M18 192 V163 M302 192 H273 M302 192 V163" stroke="'+color+'" stroke-width="1.5" opacity=".65"/></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
