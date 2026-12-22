---
layout: project_page
permalink: /

title: "HRDexDB: A 4D Dexterous Grasping Dataset Across Human and Multiple Robot Embodiments"
authors:
  - name: Jongbin Lim
    affiliation: [1]
    equal_contributor: true
    homepage: https://jongbinlim.github.io/
  - name: Taeyun Ha
    affiliation: [1]
    equal_contributor: true
    homepage: https://hahahataeyun.github.io/
  - name: Seongho Cha
    affiliation: [1]
  - name: Kanghyeon Cho
    affiliation: [1]
  - name: Mingi Choi
    affiliation: [1]
    homepage: https://willi19.github.io/
  - name: Subin Jeon
    affiliation: [1]
    homepage: https://sites.google.com/yonsei.ac.kr/subinjeon/home
  - name: Jisoo Kim
    affiliation: [1]
    homepage: https://jlogkim.github.io/
  - name: Byungjun Kim
    affiliation: [1]
    homepage: https://bjkim95.github.io
  - name: Hanbyul Joo
    affiliation: [1, 2]
    corresponding_author: true
    homepage: https://jhugestar.github.io/
affiliations:
  - name: Seoul National University
    logo_alt: Visual Computing Lab
    logo: vclab.png
    url: https://jhugestar.github.io/
  - name: RLWRLD
    logo: rlwrld.svg
    url: https://www.rlwrld.ai/en
paper: ./static/pdf/hrdexdb.pdf
arxiv: https://arxiv.org/abs/2604.14944
code: https://github.com/snuvclab/HRDexDB
data: https://huggingface.co/datasets/HRDexDB/HRDexDB
dataset_visualizer: /gallery-index.html
objects:
  - [blue_vase, Blue vase]
  - [balloon_whisk, Balloon whisk]
  - [cactus, Cactus]
  - [yellow_funnel, Funnel]
  - [bamboo_basket, Bamboo basket]
  - [spray_bottle, Spray bottle]
---

<section class="wrap hero">
  <div>
    <h1>
      <img class="wordmark" src="{{ '/static/image/hrdexdb_logo.png' | relative_url }}" alt="HRDexDB" width="1888" height="588">
      {{ page.title | remove_first: "HRDexDB: " }}
    </h1>
    <div class="authors" role="list" aria-label="Authors">
      {% for author in page.authors %}
        <span role="listitem">{% if author.homepage %}<a href="{{ author.homepage }}">{{ author.name }}</a>{% else %}{{ author.name }}{% endif %}<sup>{{ author.affiliation | join: "," }}{% if author.equal_contributor %}*{% endif %}{% if author.corresponding_author %}†{% endif %}</sup></span>
      {% endfor %}
    </div>
    <div class="affiliations">
      {% for org in page.affiliations %}
        <a href="{{ org.url }}">
          <img src="{{ '/static/image/' | append: org.logo | relative_url }}" alt="{{ org.logo_alt }}">
          <span><sup>{{ forloop.index }}</sup> {{ org.name }}</span>
        </a>
      {% endfor %}
    </div>
    <p class="author-note"><span><b>*</b> Equal contribution</span><span><b>†</b> Corresponding author</span></p>
    <div class="actions">
      <a href="{{ page.data }}"><img src="{{ '/static/image/huggingface.svg' | relative_url }}" width="26" height="24" alt="">Get dataset</a>
      <a href="{{ page.dataset_visualizer | relative_url }}">Explore gallery <span aria-hidden="true">↗</span></a>
      <a href="{{ page.arxiv }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6"/></svg>Paper (arXiv)</a>
      <a href="{{ page.code }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 3 10 21"/></svg>Code</a>
    </div>
  </div>
  <div class="grasp-grid">
    <video width="1440" height="1440" src="static/videos/grasp_grid.mp4" poster="static/videos/grasp_grid.webp" muted loop playsinline autoplay aria-label="Nine grasps by human, Allegro, Inspire and Robotiq hands"></video>
    <button class="playback" hidden aria-label="Pause grasp animation"></button>
  </div>
</section>

<div class="band">
  <dl class="wrap stats">
    <div><dt>Grasp trials</dt><dd>3.2K</dd></div>
    <div><dt>Everyday objects</dt><dd>100</dd></div>
    <div><dt>Hand embodiments</dt><dd>5</dd></div>
    <div><dt>Synchronized cameras</dt><dd>23</dd></div>
  </dl>
</div>

<div class="wrap">
  <a id="research" class="research-link" href="{{ '/research/' | relative_url }}">
    <div>
      <img class="research-icon" src="{{ '/static/image/research-icon.svg' | relative_url }}" width="88" height="88" alt="">
      <h2>HRDexDB in research</h2>
      <p>See how researchers use HRDexDB in their work!</p>
    </div>
    <span>Explore research uses <b aria-hidden="true">→</b></span>
  </a>
  <section id="abstract" class="section">
    <div class="split">
      <div>
        <span class="label">01 / Research</span>
        <h2>Abstract</h2>
        <a class="out" href="{{ page.arxiv }}">Read the paper</a>
      </div>
      <p>We present <b>HRDexDB</b>, a real-world 4D dexterous grasping dataset capturing 3D hand-object interaction trajectories over time across five embodiments. The dataset comprises 3.2K trials over 100 diverse objects. Using a synchronized multi-camera system and an integrated reconstruction pipeline, HRDexDB provides multi-view and egocentric RGB observations, 3D hand geometry, robot states, and object 6D pose trajectories, together with success/failure annotations. Human and robotic hands interact with shared objects, enabling the study of embodiment-dependent grasp strategies and contact patterns. We demonstrate the dataset’s utility through human-to-robot contact map transfer, visual robot-object contact estimation, and retrieval-assisted grasping. Together, these results establish HRDexDB as a resource for studying and learning dexterous interactions across human and robotic embodiments.</p>
    </div>
    <video class="teaser" width="2560" height="854" src="static/videos/grasp_gallery.mp4" poster="static/videos/grasp_gallery_poster.jpg" autoplay loop muted controls playsinline preload="metadata" aria-label="Diverse hand and object interactions in HRDexDB"></video>
  </section>
</div>

<section class="section band">
  <div class="wrap">
    <div class="section-head">
      <div><span class="label">02 / Object gallery</span><h2>Explore the objects</h2></div>
      <a class="out" href="{{ '/object-gallery.html' | relative_url }}">View all 3D models</a>
    </div>
    <div class="objects">
      {% for item in page.objects %}
        <a href="{{ '/object-gallery.html' | relative_url }}?object={{ item[0] }}">
          <img loading="lazy" width="360" height="360" src="static/gallery-object-thumbs/{{ item[0] }}/thumb.png" alt="">
          <span>{{ item[1] }}</span>
        </a>
      {% endfor %}
    </div>
  </div>
</section>

<section id="dataset" class="wrap section">
  <div class="section-head">
    <div><span class="label">03 / Dataset</span><h2>Human and robot grasps</h2></div>
    <a class="out" href="{{ '/gallery.html' | relative_url }}">Browse sequences</a>
  </div>
  <p class="intro">Compare a human hand with four robotic hands on the same everyday objects. Each trial includes synchronized camera views, 3D geometry and a grasp success label.</p>
  <div class="examples">
    <figure>
      <video controls autoplay muted loop playsinline preload="metadata" width="1280" height="466" poster="static/videos/human_grasping_poster.jpg" aria-label="Human grasping sequences">
        <source src="static/videos/human_grasping.mp4" type="video/mp4">
        <source src="static/videos/human_grasping.webm" type="video/webm">
      </video>
      <figcaption><h3>Human</h3>Follow the hand and object from the participant’s perspective and from cameras around the table.</figcaption>
    </figure>
    <figure>
      <video controls autoplay muted loop playsinline preload="metadata" width="1280" height="470" poster="static/videos/robot_grasping_poster.jpg" aria-label="Robot grasping sequences">
        <source src="static/videos/robot_grasping.mp4" type="video/mp4">
        <source src="static/videos/robot_grasping.webm" type="video/webm">
      </video>
      <figcaption><h3>Robot</h3>Compare grasps from Allegro V5, Inspire F1, Inspire DFTP and Robotiq 2F-85 using synchronized robot states.</figcaption>
    </figure>
    <figure>
      <video src="static/videos/paired_annotations.mp4" poster="static/videos/paired_annotations_poster.jpg" width="1920" height="960" controls autoplay muted loop playsinline preload="metadata" aria-label="Paired 3D annotations"></video>
      <figcaption><h3>3D annotations</h3>Check how the reconstructed hand and the object’s 6D pose align with the RGB frames across camera views.</figcaption>
    </figure>
    <figure>
      <a href="static/image/contact_visualization.png"><img loading="lazy" src="static/image/contact_visualization.png" width="2208" height="1026" alt="Human and robot contact maps for the same objects"></a>
      <figcaption><h3>Contact maps</h3>See where the fingers and palm touch each object and how those contact regions change across hands.</figcaption>
    </figure>
  </div>
</section>

<section id="capture-system" class="wrap section">
  <div class="split">
    <div><span class="label">04 / Capture system</span><h2>23 synchronized cameras</h2></div>
    <p>The capture rig records each grasp from multiple angles. Combining these views with robot joint measurements helps track the object even when fingers obscure it.</p>
  </div>
  <a href="static/image/capture_system.png"><img loading="lazy" src="static/image/capture_system.png" width="1946" height="710" alt="Camera synchronization diagram, human capture and robot teleoperation"></a>
</section>

<section id="bibtex" class="band section">
  <div class="wrap split">
    <div><span class="label">05 / BibTeX</span><h2>Citation</h2><a class="out" href="{{ page.arxiv }}">arXiv:2604.14944</a></div>
    <div class="citation">
      <div><span class="label">BibTeX</span><button type="button" hidden aria-live="polite">Copy</button></div>
      <pre><code>@misc{lim2026hrdexdb,
  title={HRDexDB: A 4D Dexterous Grasping Dataset Across Human and Multiple Robot Embodiments},
  author={Jongbin Lim and Taeyun Ha and Seongho Cha and Kanghyeon Cho and Mingi Choi and Subin Jeon and Jisoo Kim and Byungjun Kim and Hanbyul Joo},
  year={2026},
  eprint={2604.14944},
  archivePrefix={arXiv},
  primaryClass={cs.RO},
  url={https://arxiv.org/abs/2604.14944},
}</code></pre>
    </div>
  </div>
</section>

<section id="contact" class="wrap section split">
  <div><span class="label">06 / Contact</span><h2>Get in touch</h2></div>
  <div class="contacts">
    <div><h3><a href="https://jongbinlim.github.io/">Jongbin Lim</a></h3><a class="out" href="mailto:whdqls0534@snu.ac.kr">whdqls0534@snu.ac.kr</a></div>
    <div><h3><a href="https://hahahataeyun.github.io/">Taeyun Ha</a></h3><a class="out" href="mailto:taeyun012@snu.ac.kr">taeyun012@snu.ac.kr</a></div>
  </div>
</section>
