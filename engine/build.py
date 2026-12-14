"""Regenerate the static portfolio from the repository root with python engine/build.py."""
from pathlib import Path
from html import escape
projects=[
('ceylonicus','Ceylonicus','Compiler','A compiler for programs written in Sinhala and English.','C / LLVM','ff7842',
 'CeylonicusC reads .cyl files and produces native executables. The original interpreter was written in Python. This version uses C for both the compiler and the runtime.',
 'The lexer recognises Sinhala and English keywords. The parser builds a syntax tree, then the compiler emits LLVM IR. The build command links the program with the runtime. The run command executes it directly.',
 [('Source code','https://github.com/RezSat/CeylonicusC'),('Releases','https://github.com/RezSat/CeylonicusC/releases')],
 'hello.cyl','විචල්ය අංකයක් = 10\nලියන්න(අංකයක්)\n\n$ ceylonicus run hello.cyl\n10'),
('executable-animator','Executable Animator','Sonification','A desktop app that turns binary files into audio and visualisations.','Python / WAV / PNG','89aaff',
 'Executable Animator reads a binary file in small windows. It generates a WAV track and a PNG dashboard from the bytes, without running the file.',
 'A Python worker measures byte frequency, entropy and bit patterns. The desktop interface plays the track alongside an oscilloscope, spectrum bars or a radial visualiser. The browser demo below uses a simpler mapping, one note for each of 32 bytes.',
 [('Source code','https://github.com/RezSat/executable-animator'),('Byte lab','/lab/')],
 'Byte player',''),
('mathematishia','Mathematishia','Computer algebra','A symbolic algebra system that keeps track of domain restrictions.','Rust / Python','c3ff55',
 'Mathematishia handles exact arithmetic, polynomial operations and equation solving. The command-line program and Python bindings use the same Rust kernel.',
 'Simplifying a rational expression can hide an excluded value. The kernel stores restrictions alongside the result so later operations can still check them. In the example below, the original denominator is zero at x = 1.',
 [('Source code','https://github.com/RezSat/mathematishia')],'Cancellation','(x² − 1) / (x − 1)\n= (x + 1)(x − 1) / (x − 1)\n= x + 1      x ≠ 1'),
('inman','InMan','Desktop software','A Windows inventory manager for office equipment and employee assignments.','Rust / SQLite','ff8dc4',
 'I built InMan for the Employees’ Trust Fund Board to track office equipment, employee assignments and transfers between divisions.',
 'Version 2 replaces the Python interface with a native Rust application. It reads the existing SQLite inventory format, so offices can keep their records. The inventory view lists search results and the division view shows assigned equipment.',
 [('Source code','https://github.com/RezSat/InMan'),('Windows release','https://github.com/RezSat/InMan/releases/tag/v2.0.0')],'Example transfer','Asset       Monitor 042\nFrom        Finance\nTo          Operations\nStatus      Assigned'),
('tools','RezSat Tools','Web applications','Browser tools for creating documents and handling common development tasks.','Web','51e7d6',
 'RezSat Tools brings document generators and developer utilities together on one website. The résumé builder is one of the tools.',
 'The résumé builder takes structured information about education, work and projects and formats it into a document. Each utility has its own workflow, so visitors can open the tool they need directly from the collection.',
 [('Launch tools','https://tools.rezsat.me')],'Résumé builder','01   Contact details\n02   Work experience\n03   Projects\n04   Education'),
('saturday','Saturday','Studio','I co-founded Saturday and lead engineering at the studio.','Co-founder / Engineering lead','ffad3e',
 'Saturday is my main venture. We design and build websites, online shops and internal software for businesses.',
 'I lead development from the first prototype through launch. My work includes storefronts, inventory systems, payment integrations and the tools teams use to manage orders.',
 [('bysaturday.studio','https://bysaturday.studio')],'Studio','')]
articles=[('Turning an EXE into music','i-turned-an-exe-into-music-and-it-actually-tells-you-something-27e3d1e86fe5'),('CPython’s object model and reference counting','cpython-object-model-and-reference-counting-trying-to-make-sense-of-pyobject-and-pytypeobject-a595a979587b'),('How Python swaps variables','swapping-variables-in-python-behind-the-scenes-of-a-b-b-c-cd6245198df7')]
def links(items):
 return '<div class="links">'+''.join(f'<a href="{url}">{name} ↗</a>' for name,url in items)+'</div>'
def write(path,title,desc,body,scene=None):
 file=Path(path.lstrip('/'))/'index.html'
 file.parent.mkdir(exist_ok=True,parents=True)
 active='work' if path.startswith('/work') else path.strip('/')
 nav=''.join(f'<a href="/{name}/" '+('aria-current="page"' if name==active else '')+'>'+name.capitalize()+'</a>' for name in ['work','about','writing'])+ '<a href="/work/saturday/">Studio</a>'
 scripts=''.join(f'<script defer src="/{s}.js"></script>' for s in ['v/gsap.min','v/anime.min','engine/site','engine/score','engine/lava']+(['engine/sculpt'] if path in ['/about/','/contact/'] else [])+(['engine/field'] if scene!=None else []))
 file.write_text(f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — Yehan Wasura</title><meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#080809"><link rel="canonical" href="https://rezsat.me{path}">
<link rel="icon" href="/engine/yw.svg"><link rel="preload" href="/v/type.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/engine/site.css">{scripts}</head>
<body id="entry" data-scene="{scene if scene!=None else ''}" class="{'home' if path=='/' else 'inside'}">
<a class="skip" href="#main">Skip navigation</a>
<div class="shutter" aria-hidden="true">{'<i></i>'*7}</div>
<header><a class="logo" href="/" aria-label="Home"><img alt="" src="/engine/yw.svg"><span>Home</span></a>
<nav>{nav}</nav><a class="contact" href="/contact/">Contact ↗</a></header>
<main id="main">{body}</main>
<footer id="connect">{wave() if scene is None else ''}<div class="reach"><small>Contact &nbsp; / &nbsp; Sri Lanka</small><h2><a href="{'mailto:wasurayehan@gmail.com' if path=='/contact/' else '/contact/'}">Get in touch<em> ↗</em></a></h2><a class="mail" href="mailto:wasurayehan@gmail.com">wasurayehan@gmail.com ↗</a>
{links([('GitHub','https://github.com/RezSat'),('LinkedIn','https://www.linkedin.com/in/yehanwasura'),('Résumé','/resume/'),('OpenProcessing','https://openprocessing.org/@rezsat'),('Archive','/archive/')])}</div></footer></body></html>''')
def wave():
 return '<button class="sound" aria-label="Play music" aria-pressed="false" hidden><span class="meter" aria-hidden="true">'+('<i></i>'*43)+'</span><span class="caption">Sound off</span></button>'
def field():
 return '''<div class="space" aria-hidden="true"></div>
 <div class="model"><canvas aria-hidden="true"></canvas></div>
 <div class="tools" hidden><button id="explode" aria-label="Split geometry" aria-pressed="false" title="Split geometry"><svg viewBox="0 0 24 24"><path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg></button>
 <button id="motion" aria-label="Pause motion" title="Pause motion">Ⅱ</button></div>'''
ids=[1,5,3,2,4,6]
rows=''.join(f'''<a id="project-{ids[i]}" class="row project" style="--c:#{p[5]}" href="/work/{p[0]}/"><small>0{i+1}</small><img loading="lazy" src="/engine/{p[0]}.webp" alt=""><strong>{p[1]}</strong><span>{p[2]}</span><b>↗</b></a>''' for i,p in enumerate(projects))
chapters=''.join(f'''<article data-color="{p[5]}" id="chapter-{i}"><small>0{i+1} / 06 &nbsp; — &nbsp; {p[2]}</small><h2>{p[1]}</h2><p>{p[3]}</p><a class="pill" href="/work/{p[0]}/">View project <span>↗</span></a></article>''' for i,p in enumerate(projects))
write('/','RezSat','Yehan Wasura, software engineer in Sri Lanka. Compilers, computer algebra, audio software and web applications.',f'''
<div id="journey"><section class="screen">{field()}
<div class="copy"><div class="name">
<div class="role"><i></i> Software engineer</div>
<h1><span>Yehan</span><span>Wasura<em>.</em></span></h1>
<div class="intro"><a class="pill" href="#work">Explore work <span>↓</span></a><a href="/about/">About me ↗</a></div></div>
{chapters}</div>
<div class="console"><a class="down" href="#work"><span>↓</span> Scroll to explore</a>
{wave()}
<div class="steps"><output>00 / 06</output><button id="prev" aria-label="Previous scene">←</button><button id="next" aria-label="Next scene">→</button></div></div>
</section></div>
<section class="index" id="work"><small>Project index / 06</small>{rows}</section>
<div id="identity" class="index"><small>More</small>{links([('About','/about/'),('Writing','/writing/'),('Creative coding','/art/'),('Byte lab','/lab/')])}</div>''',0)
write('/work/','Work','Software by Yehan Wasura.',f'<section class="index"><h1>Work<em>.</em></h1>{rows}</section>')
for i,p in enumerate(projects):
 slug,name,cat,desc,tech,color,summary,method,urls,label,sample=p
 nxt=projects[(i+1)%len(projects)]
 demo=f'<pre>{sample}</pre>' if sample else '''<div class="player"><div id="bars"></div><select aria-label="File"><option value="rs.svg">Logo.svg</option><option value="world.css">World.css</option><option value="imago-720.webp">Imago.webp</option></select><button id="listen" disabled>▶ Play</button><p id="error"></p></div>'''
 if i==0:
  demo+='<button id="language" hidden>Show English syntax</button>'
 if i==2:
  demo+='<label hidden id="try">Test x = <output>1</output><input type="range" min="-5" max="5" value="1" aria-label="Value of x"><strong>Undefined at x = 1</strong></label>'
 if slug=='saturday':
  demo='<div class="studio-mark">Saturday<em>.</em></div><a class="studio-link" href="https://bysaturday.studio">bysaturday.studio ↗</a>'
 write('/work/'+slug+'/',name,desc,f'''<section class="screen detail" style="--c:#{color}">{field()}
 <div class="copy"><small>0{i+1} / 06 &nbsp; — &nbsp; {cat}</small><h1>{name}</h1><p>{desc}</p>{links(urls)}</div>
 <div class="console">{wave()}<a href="#details" class="readmore">Details ↓</a></div></section>
 <section class="story" id="details"><div><small>{tech}</small><h2>{name}</h2><p>{summary}</p><p>{method}</p></div><aside><small>{label}</small>{demo}</aside></section>
 <a class="row onward" href="/work/{nxt[0]}/"><small>Next project</small><strong>{nxt[1]}</strong><b>→</b></a>''',i)
write('/about/','About','Yehan Wasura, software engineer and co-founder of Saturday.',f'''<section class="bio"><canvas class="sculpt" data-form="portrait" aria-hidden="true"></canvas><div><small>About &nbsp; / &nbsp; Sri Lanka</small><h1>Yehan<br>Wasura<em>.</em></h1><p>I’m a software engineer and co-founder of several startups. My main focus is <a href="/work/saturday/">Saturday</a>, where I lead engineering.</p><p>I study data science at Sabaragamuwa University of Sri Lanka. My independent projects include a compiler for Sinhala and English, a computer algebra system in Rust and a tool that converts binary files into audio.</p>{links([('Résumé','/resume/'),('Saturday','/work/saturday/'),('Creative coding','/art/'),('Data science','https://github.com/RezSat/Data_Science__Machine_Learning-Projects')])}</div></section>''')
write('/contact/','Contact','Contact Yehan Wasura for software projects and collaborations.',f'''<section class="bio correspondence"><canvas class="sculpt" data-form="bloom" aria-hidden="true"></canvas><div><small>Contact &nbsp; / &nbsp; Sri Lanka</small><h1>Get in<br>touch<em>.</em></h1><a class="direct" href="mailto:wasurayehan@gmail.com">wasurayehan@gmail.com ↗</a>{links([('LinkedIn','https://www.linkedin.com/in/yehanwasura'),('GitHub','https://github.com/RezSat'),('Saturday','https://bysaturday.studio')])}</div></section>''')
write('/writing/', 'Writing','Articles about Python internals and binary analysis.', '<section class="index"><h1>Writing<em>.</em></h1>'+''.join(f'<a class="row article" href="https://medium.com/codetodeploy/{slug}"><small>0{i+1}</small><strong>{name}</strong><b>↗</b></a>' for i,(name,slug) in enumerate(articles))+'</section>')
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>https://rezsat.me/'+path+'</loc></url>' for path in ['', 'about/','contact/','writing/','work/','art/','archive/','engineering/','resume/','lab/']+['work/'+p[0]+'/' for p in projects])+'</urlset>')
