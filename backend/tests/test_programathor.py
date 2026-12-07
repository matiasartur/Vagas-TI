from app.sources.programathor import extract_jobs

LISTING_HTML = """
<div class="col-md-9">
  <div class="cell-list ">
    <a href="/jobs/33724-desenvolvedor-a-mobile-flutter-senior">
      <div class="cell-list-content"><h3 class="text-24 line-height-30">Desenvolvedor(a) Mobile Flutter - Sênior</h3><div class='cell-list-content-icon'><span><i class='fa fa-briefcase'></i>Ubuntu Future Labs</span><span><i class='fas fa-map-marker-alt'></i>Remoto</span><span><i class='fa fa-building'></i>Pequena/média empresa</span><span><i class='far fa-chart-bar'></i>Sênior</span><span><i class='far fa-file-alt'></i>PJ</span></div><div><span class='tag-list background-gray'>Dart</span><span class='tag-list background-gray'>Flutter</span></div></div>
    </a>
  </div>
  <div class="cell-list min-height-180">
    <ins class="adsbygoogle"></ins>
  </div>
  <div class="cell-list ">
    <a href="/jobs/40001-estagio-front-end">
      <div class="cell-list-content"><h3 class="text-24 line-height-30">Estágio Front-end</h3><div class='cell-list-content-icon'><span><i class='fa fa-briefcase'></i>Empresa Exemplo</span><span><i class='fas fa-map-marker-alt'></i>Recife</span><span><i class='far fa-chart-bar'></i>Júnior</span><span><i class='far fa-file-alt'></i>Estágio</span></div><div><span class='tag-list background-gray'>React</span><span class='tag-list background-gray'>TypeScript</span></div></div>
    </a>
  </div>
</div>
"""


def test_reads_every_job_card_and_skips_ads():
    jobs = extract_jobs(LISTING_HTML)

    assert [job.id for job in jobs] == ["programathor-33724", "programathor-40001"]


def test_reads_card_details():
    remote_job, internship = extract_jobs(LISTING_HTML)

    assert remote_job.company == "Ubuntu Future Labs"
    assert remote_job.workplace == "Remoto"
    assert remote_job.level is None
    assert internship.city == "Recife"
    assert internship.level == "Estágio"
    assert internship.url == "https://programathor.com.br/jobs/40001-estagio-front-end"


def build_card(title: str, experience: str) -> str:
    return f"""
    <div class="cell-list ">
      <a href="/jobs/1-vaga">
        <h3 class="text-24 line-height-30">{title}</h3><div class='cell-list-content-icon'><span><i class='far fa-chart-bar'></i>{experience}</span><span><i class='far fa-file-alt'></i>CLT</span></div>
      </a>
    </div>
    """


def test_junior_card_gets_junior_level():
    job = extract_jobs(build_card("Desenvolvedor(a) Backend Javascript (Node.js) Jr", "Júnior"))[0]

    assert job.level == "Júnior"


def test_senior_role_marked_as_junior_is_discarded():
    job = extract_jobs(build_card("Lead Full-stack Engineer .NET + React.js + Azure", "Júnior"))[0]

    assert job.level is None


def test_card_tags_are_searchable():
    internship = extract_jobs(LISTING_HTML)[1]

    assert "React" in internship.description
    assert "TypeScript" in internship.description


def test_removes_new_badge_and_workplace_from_location():
    html = """
    <div class="cell-list ">
      <a href="/jobs/33954-desenvolvedor-a-full-stack-junior">
        <h3 class="text-24 line-height-30">Desenvolvedor(a) Full Stack Júnior<span class="new-label">NOVA</span></h3><div class='cell-list-content-icon'><span><i class='fa fa-briefcase'></i>Nors</span><span><i class='fas fa-map-marker-alt'></i>Campo Grande MS  (Híbrido)</span></div>
      </a>
    </div>
    """

    job = extract_jobs(html)[0]

    assert job.title == "Desenvolvedor(a) Full Stack Júnior"
    assert job.city == "Campo Grande"
    assert job.state == "Mato Grosso do Sul"
    assert job.country == "Brasil"
    assert job.workplace == "Híbrido"


def test_removes_presential_badge_from_title():
    html = """
    <div class="cell-list ">
      <a href="/jobs/2-python-junior">
        <h3 class="text-24 line-height-30"><span class="presential-only-badge">📍 PRESENCIAL - SOMENTE PARA CANDIDATOS NO LOCAL</span> Desenvolvedor(a) Python Júnior</h3><div class='cell-list-content-icon'><span><i class='fas fa-map-marker-alt'></i>São Paulo  (Presencial)</span><span><i class='far fa-chart-bar'></i>Júnior</span></div>
      </a>
    </div>
    """

    job = extract_jobs(html)[0]

    assert job.title == "Desenvolvedor(a) Python Júnior"
    assert job.workplace == "Presencial"
    assert job.city == "São Paulo"
    assert job.state == "São Paulo"


def test_empty_result_page_returns_no_jobs():
    assert extract_jobs("<p>Nenhum resultado encontrado</p>") == []
