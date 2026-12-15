import { Sneaker } from '../models/sneaker.model';

const SHEET_A = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_111544_6033edfa-72b6-4565-bea5-98af606a7577.png';
const SHEET_B = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_071531_25726926-dfbe-42fd-9a1b-4d359b7cbfd6.png';

const themes = {
  glacier: { bgA:'#9AA8BD',bgB:'#E2E8F1',bgDeep:'#6F7F99',glow:'#F2F6FB',ink:'#1E2A44',sub:'#3E4E6A',esp:'#1E2A44',gold:'#A9C3E6',burnt:'#5E7690',tip:'#7FA6D6',pale:'#EEF2F8',sh:'#1E2A44',disc:'#EAF0F7',keyInk:'#1E2A44',hexS:'#1E2A44' },
  aqua: { bgA:'#7DB4D6',bgB:'#DDEFF8',bgDeep:'#4C8DB8',glow:'#F0FAFF',ink:'#12304A',sub:'#2D5470',esp:'#12304A',gold:'#6FE0DE',burnt:'#1E6E74',tip:'#3CC1C0',pale:'#EAF6FC',sh:'#12304A',disc:'#E6F4FA',keyInk:'#12304A',hexS:'#12304A' },
  olive: { bgA:'#BFAF78',bgB:'#EFE6C6',bgDeep:'#9A8A50',glow:'#FBF6E2',ink:'#33300F',sub:'#57532A',esp:'#33300F',gold:'#D9D08A',burnt:'#5F6A2E',tip:'#A3B04E',pale:'#F8F3DE',sh:'#3D3510',disc:'#F3EEDB',keyInk:'#33300F',hexS:'#33300F' },
  volt: { bgA:'#2B2D2A',bgB:'#4A4D47',bgDeep:'#1A1B19',glow:'#5E625A',ink:'#F1F0E6',sub:'#B9BBAE',esp:'#1E1E1E',gold:'#C8F04A',burnt:'#C8F04A',tip:'#C8F04A',pale:'#E4F5A8',sh:'#000000',disc:'#ECEDE6',keyInk:'#1E1E1E',hexS:'#C8F04A' },
  sandstone: { bgA:'#D2A47A',bgB:'#F4DEC4',bgDeep:'#B07E52',glow:'#FFF0DE',ink:'#3B2416',sub:'#6A4630',esp:'#3B2416',gold:'#E8BE8C',burnt:'#7A4A2A',tip:'#C98A55',pale:'#FBEBDA',sh:'#5A3418',disc:'#F6ECE2',keyInk:'#3B2416',hexS:'#3B2416' },
  ember: { bgA:'#EC8961',bgB:'#FBCDAA',bgDeep:'#CD5C34',glow:'#FFE2C8',ink:'#2A1A14',sub:'#5A3426',esp:'#3A1D0E',gold:'#F6A35C',burnt:'#C2461A',tip:'#FF8A3C',pale:'#FCE4D4',sh:'#78280E',disc:'#F4E9E2',keyInk:'#2A1A14',hexS:'#3A1D0E' },
  coral: { bgA:'#E9705F',bgB:'#FCCBC0',bgDeep:'#C94A3C',glow:'#FFE4DC',ink:'#4A1410',sub:'#7A2C24',esp:'#4A1410',gold:'#FF9C88',burnt:'#B8322A',tip:'#FF6F5B',pale:'#FDE3DC',sh:'#7A1E14',disc:'#FAEAE6',keyInk:'#4A1410',hexS:'#4A1410' },
  rose: { bgA:'#E99CB1',bgB:'#FBDDE6',bgDeep:'#CC6F8A',glow:'#FFF0F4',ink:'#4A1626',sub:'#7A3A4E',esp:'#4A1626',gold:'#F7A9BE',burnt:'#D0607A',tip:'#E57D98',pale:'#FDEAF0',sh:'#6E2238',disc:'#FBEFF3',keyInk:'#4A1626',hexS:'#4A1626' },
  burgundy: { bgA:'#B5586B',bgB:'#EDB5C0',bgDeep:'#8E3446',glow:'#F8DDE3',ink:'#3A0E18',sub:'#5E2232',esp:'#3A0E18',gold:'#F3C3C8',burnt:'#6E1F2E',tip:'#D9707F',pale:'#F6DCE1',sh:'#4A0E1C',disc:'#F6E8EB',keyInk:'#3A0E18',hexS:'#3A0E18' },
  lavender: { bgA:'#AA97DD',bgB:'#E8DFF8',bgDeep:'#8670C4',glow:'#F6F1FF',ink:'#2A1E52',sub:'#4C3E7A',esp:'#2A1E52',gold:'#C9B8F2',burnt:'#6A4FB8',tip:'#9A80E0',pale:'#F1ECFC',sh:'#2A1E52',disc:'#F1ECFA',keyInk:'#2A1E52',hexS:'#2A1E52' },
  navy: { bgA:'#22305E',bgB:'#3E5191',bgDeep:'#141D3E',glow:'#5468A8',ink:'#F4EFE2',sub:'#B9C0D8',esp:'#1D2C5A',gold:'#F4C430',burnt:'#F4C430',tip:'#F4C430',pale:'#F4D35E',sh:'#05091A',disc:'#E9ECF4',keyInk:'#1D2C5A',hexS:'#F4C430' },
  panda: { bgA:'#A9A9A9',bgB:'#EFEFEF',bgDeep:'#858585',glow:'#FFFFFF',ink:'#151515',sub:'#444444',esp:'#151515',gold:'#E6E6E6',burnt:'#151515',tip:'#5A5A5A',pale:'#F4F4F4',sh:'#111111',disc:'#F2F2F2',keyInk:'#151515',hexS:'#151515' }
} as const;

const desc = 'Featherlight knit upper on a sculpted foam sole.';
const sub = 'Built for long runs and everyday city miles.';

export const SNEAKERS: Sneaker[] = [
  { id:1, colourway:'Glacier', name:'Polar Glide', isNew:false, source:'sheet', imageUrl:SHEET_A, bbox:[.3516,.0582,.6364,.4401], theme:themes.glacier, description:desc, secondaryDescription:sub },
  { id:2, colourway:'Aqua', name:'Wave Shift', isNew:true, source:'sheet', imageUrl:SHEET_B, bbox:[.6815,.5214,.9823,.9264], theme:themes.aqua, description:desc, secondaryDescription:sub },
  { id:3, colourway:'Olive', name:'Moss Trail', isNew:false, source:'sheet', imageUrl:SHEET_B, bbox:[.3482,.0539,.6501,.4572], theme:themes.olive, description:desc, secondaryDescription:sub },
  { id:4, colourway:'Volt', name:'Volt Surge', isNew:false, source:'single', imageUrl:'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_064931_d6df0d15-119a-4b3c-92ab-fa3f5edaa476.png', bbox:[.166,.0824,.832,.9294], theme:themes.volt, description:desc, secondaryDescription:sub },
  { id:5, colourway:'Sandstone', name:'Dune Pacer', isNew:false, source:'sheet', imageUrl:SHEET_B, bbox:[.016,.0557,.3168,.4572], theme:themes.sandstone, description:desc, secondaryDescription:sub },
  { id:6, colourway:'Ember', name:'Aero Drift', isNew:false, source:'sheet', imageUrl:SHEET_A, bbox:[.0297,.0591,.3162,.4392], theme:themes.ember, description:desc, secondaryDescription:sub },
  { id:7, colourway:'Coral', name:'Reef Dash', isNew:true, source:'sheet', imageUrl:SHEET_A, bbox:[.0291,.5248,.3162,.9084], theme:themes.coral, description:desc, secondaryDescription:sub },
  { id:8, colourway:'Rose', name:'Bloom Rise', isNew:true, source:'sheet', imageUrl:SHEET_B, bbox:[.3482,.5214,.6501,.9255], theme:themes.rose, description:desc, secondaryDescription:sub },
  { id:9, colourway:'Burgundy', name:'Ruby Pulse', isNew:false, source:'sheet', imageUrl:SHEET_B, bbox:[.6809,.0539,.9823,.4572], theme:themes.burgundy, description:desc, secondaryDescription:sub },
  { id:10, colourway:'Lavender', name:'Lilac Float', isNew:false, source:'sheet', imageUrl:SHEET_A, bbox:[.6747,.0591,.9623,.4401], theme:themes.lavender, description:desc, secondaryDescription:sub },
  { id:11, colourway:'Navy', name:'Dusk Racer', isNew:false, source:'sheet', imageUrl:SHEET_A, bbox:[.3527,.524,.6364,.9092], theme:themes.navy, description:desc, secondaryDescription:sub },
  { id:12, colourway:'Panda', name:'Mono Flux', isNew:true, source:'sheet', imageUrl:SHEET_B, bbox:[.016,.5231,.3168,.9264], theme:themes.panda, description:desc, secondaryDescription:sub }
];

export function proxyImage(url: string, width = 1600): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${width}&q=85`;
}
