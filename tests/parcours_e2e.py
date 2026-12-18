# Parcours bout en bout (Playwright). Prérequis : npm run build puis
#   ADMIN_PASSWORD=test-admin-123 npx next start -p 3111   (mode démo, sans Supabase)
#   python3 tests/parcours_e2e.py
# Le serveur doit être fraîchement démarré (l état démo est en mémoire).
import re, sys
from playwright.sync_api import sync_playwright, expect
B="http://localhost:3111"; OUT="/tmp"
res=[]
def ok(n,c,d=""):
    res.append((n,bool(c))); print(("PASS" if c else "FAIL"),n,d)
with sync_playwright() as p:
    br=p.chromium.launch(); ctx=br.new_context(viewport={"width":1280,"height":900}, device_scale_factor=1); pg=ctx.new_page()
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(B); 
    ok("home villes", pg.get_by_text("Paris").first.is_visible() and pg.get_by_text("Aubervilliers").first.is_visible())
    ok("home compteur paris", "5 couturiers" in pg.inner_text("body"))
    ok("home : boutons Trouver à <ville>", pg.get_by_role("link",name="Trouver à Paris").is_visible())
    pg.wait_for_selector(".lify-pin", timeout=15000)
    tous=pg.locator(".lify-pin").count()
    ok("accueil : carte avec tous les repères", tous>=5, str(tous))
    ok("accueil : filtres de ville", pg.get_by_role("button",name="Toutes les villes").is_visible())
    pg.get_by_role("button",name="Paris",exact=True).click(); pg.wait_for_timeout(500)
    ok("accueil : filtre Paris → 5 repères", pg.locator(".lify-pin").count()==5, str(pg.locator(".lify-pin").count()))
    pg.get_by_role("button",name="Toutes les villes").click(); pg.wait_for_timeout(500)
    ok("accueil : retour toutes villes", pg.locator(".lify-pin").count()==tous)
    ok("accueil : lien fiche avec slug de ville", pg.locator("ul[aria-label='Liste des couturiers'] a[href^='/paris/']").count()>=1)
    pg.screenshot(path=f"{OUT}/home.png", full_page=True)
    pg.goto(B+"/paris"); pg.wait_for_selector(".lify-pin", timeout=15000)
    ok("carte 5 repères", pg.locator(".lify-pin").count()==5, str(pg.locator(".lify-pin").count()))
    pg.locator("ul[aria-label='Liste des couturiers'] .tag-card").nth(2).click()
    pg.wait_for_timeout(400)
    ok("sélection liste→carte (1 pin actif)", pg.locator(".lify-pin--actif").count()==1 and pg.locator(".lify-pin--actif").inner_text()=="3")
    pg.locator(".leaflet-marker-icon").nth(0).evaluate("e => e.click()"); pg.wait_for_timeout(400)
    ok("clic carte→liste", pg.locator(".lify-pin--actif").inner_text()=="1")
    pg.screenshot(path=f"{OUT}/ville.png")
    # fiche
    pg.goto(B+"/paris/atelier-exemple-wax-18")
    ok("fiche titre", pg.get_by_role("heading",name="Atelier Exemple Wax").is_visible())
    ok("fiche bandeau exemple", "données fictives" in pg.inner_text("body"))
    car=pg.locator("section[aria-roledescription=carrousel]")
    ok("fiche : carrousel photos (3 diapositives, 1/3)", pg.locator("li[aria-roledescription=diapositive]").count()==3 and "1 / 3" in car.inner_text())
    pg.get_by_label("Photo suivante").click(); pg.wait_for_timeout(900)
    ok("carrousel : suivant → 2/3", "2 / 3" in car.inner_text())
    btn=pg.get_by_role("button",name=re.compile("J'aime"))
    btn.click(); pg.wait_for_timeout(800)
    ok("like +1", "Vous aimez · 1" in pg.inner_text("body"))
    pg.reload(); ok("like persiste", "Vous aimez · 1" in pg.inner_text("body"))
    pg.get_by_role("button",name=re.compile("Vous aimez")).click(); pg.wait_for_timeout(800)
    ok("unlike", "J'aime · 0" in pg.inner_text("body"))
    # commentaire
    pg.fill("input[name=auteur]","Awa"); pg.fill("textarea[name=texte]","Super travail, très ponctuel !")
    pg.get_by_role("button",name="Publier mon commentaire").click(); pg.wait_for_timeout(800)
    ok("commentaire en attente", "après validation" in pg.inner_text("body"))
    ok("commentaire non visible avant modération", "Super travail" not in pg.locator("section").nth(-1).inner_text().split("Laisser un commentaire")[0])
    # validation trop court
    pg.fill("input[name=auteur]","Bo"); pg.fill("textarea[name=texte]","ok"); 
    ok("validation html (minlength)", pg.evaluate("document.querySelector('textarea[name=texte]').validity.tooShort"))
    pg.screenshot(path=f"{OUT}/fiche.png", full_page=True)
    # admin mauvais mdp
    pg.goto(B+"/admin"); ok("admin redirige login", pg.url.endswith("/admin/login"))
    pg.fill("input[name=mot_de_passe]","faux"); pg.get_by_role("button",name="Entrer").click(); pg.wait_for_timeout(600)
    ok("mauvais mdp refusé", "incorrect" in pg.inner_text("body"))
    pg.fill("input[name=mot_de_passe]","test-admin-123"); pg.get_by_role("button",name="Entrer").click(); pg.wait_for_url("**/admin")
    ok("admin connecté liste", "Couturiers (8)" in pg.inner_text("body"))
    pg.goto(B+"/admin/commentaires"); ok("1 commentaire à modérer","à modérer (1)" in pg.inner_text("body") and "trace-" in pg.inner_text("body"))
    pg.get_by_role("button",name="Publier").click(); pg.wait_for_timeout(800)
    pg.goto(B+"/paris/atelier-exemple-wax-18"); ok("commentaire publié visible", "Super travail" in pg.inner_text("body"))
    # brouillon masqué
    pg.goto(B+"/admin/nouveau/edit")
    pg.fill("input[name=nom]","Atelier Brouillon Test"); pg.select_option("select[name=ville_id]",label="Paris")
    pg.fill("input[name=lat]","48,85"); pg.fill("input[name=lng]","2.35"); pg.fill("input[name=tags]","wax, Test")
    pg.get_by_role("button",name="Enregistrer").click(); pg.wait_for_url("**/admin?enregistre=*")
    ok("création brouillon", "Atelier Brouillon Test" in pg.inner_text("body"))
    pg2=ctx.new_page(); 
    r=pg2.goto(B+"/paris/atelier-brouillon-test"); ok("brouillon 404 public", r.status==404)
    pg2.goto(B+"/paris"); ok("brouillon absent de la carte", "Atelier Brouillon Test" not in pg2.inner_text("body") and "5 couturiers" in pg2.inner_text("body"))
    # validation serveur lat invalide
    pg.goto(B+"/admin/nouveau/edit"); pg.fill("input[name=nom]","X Y"); pg.select_option("select[name=ville_id]",label="Paris")
    pg.fill("input[name=lat]","999"); pg.fill("input[name=lng]","2"); pg.get_by_role("button",name="Enregistrer").click(); pg.wait_for_timeout(700)
    ok("latitude invalide refusée", "Latitude invalide" in pg.inner_text("body"))
    # clé
    pg.goto(B+"/admin/cles"); pg.select_option("select[name=couturier_id]",label="Maison Exemple Bazin"); pg.fill("input[name=libelle]","Test e2e")
    pg.get_by_role("button",name="Générer une clé").click(); pg.wait_for_selector("text=Clé générée")
    cle=pg.locator("p.font-mono").inner_text(); ok("clé générée format", re.fullmatch(r"LIFY(-[A-Z2-9]{4}){4}",cle) is not None, cle)
    pg.screenshot(path=f"{OUT}/admin_cles.png")
    # pro: bad key puis bonne
    pc=br.new_context().new_page(); pc.goto(B+"/pro"); ok("pro sans session → connexion", pc.url.endswith("/pro/connexion"))
    pc.fill("input[name=cle]","LIFY-AAAA-BBBB-CCCC-DDDD"); pc.get_by_role("button",name="Se connecter").click(); pc.wait_for_timeout(600)
    ok("fausse clé refusée","invalide" in pc.inner_text("body"))
    pc.fill("input[name=cle]",cle.lower()); pc.get_by_role("button",name="Se connecter").click(); pc.wait_for_url("**/pro")
    ok("pro connecté sur SA fiche", "Maison Exemple Bazin" in pc.inner_text("body"))
    # nouveaux champs : prénom/nom obligatoires, vidéo YouTube/Vimeo uniquement, ville modifiable
    ok("pro : champs prénom, nom, ville, vidéo présents", all(pc.locator(f"[name={n}]").count()==1 for n in ["prenom","nom_famille","ville_id","video_url"]))
    pc.fill("input[name=prenom]","Fatou"); pc.fill("input[name=nom_famille]","Diallo")
    pc.fill("input[name=tags]","bazin, broderie, NOUVEAU"); pc.fill("input[name=contact]","+33 6 11 22 33 44")
    pc.fill("input[name=video_url]","https://exemple-malveillant.com/video.mp4"); pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_timeout(800)
    ok("vidéo hors YouTube/Vimeo refusée", "Lien vidéo non reconnu" in pc.inner_text("body"))
    # React réinitialise le formulaire après une action : on ressaisit tous les champs
    pc.fill("input[name=prenom]","Fatou"); pc.fill("input[name=nom_famille]","Diallo")
    pc.fill("input[name=tags]","bazin, broderie, NOUVEAU"); pc.fill("input[name=contact]","+33 6 11 22 33 44")
    pc.fill("input[name=video_url]","https://youtu.be/dQw4w9WgXcQ"); pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=Fiche mise à jour", timeout=8000)
    ok("pro enregistre", "Fiche mise à jour" in pc.inner_text("body"))
    pc.goto(B+"/paris/maison-exemple-bazin-20"); ok("modif visible en public", "nouveau" in pc.inner_text("body") and "+33 6 11 22 33 44" in pc.inner_text("body"))
    ok("fiche : prénom et nom affichés", "Fatou Diallo" in pc.inner_text("body"))
    ok("fiche : vidéo intégrée (youtube-nocookie)", "youtube-nocookie.com/embed/dQw4w9WgXcQ" in (pc.locator("iframe").get_attribute("src") or ""))
    # adresse, horaires, itinéraire
    def base():
        pc.fill("input[name=prenom]","Fatou"); pc.fill("input[name=nom_famille]","Diallo")
        pc.fill("input[name=tags]","bazin, broderie"); pc.fill("input[name=contact]","+33 6 11 22 33 44")
    pc.goto(B+"/pro"); base()
    pc.fill("input[name=h_lun_o]","09:00"); pc.fill("input[name=h_lun_f]","")  # fermeture manquante → refus
    pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=renseignez l'heure", timeout=8000)
    ok("horaire incomplet refusé", True)
    base(); pc.fill("input[name=h_lun_o]","18:00"); pc.fill("input[name=h_lun_f]","09:00")
    pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=après l'ouverture", timeout=8000)
    ok("fermeture avant ouverture refusée", True)
    base(); pc.fill("input[name=adresse]","12 rue Exemple, 75018 Paris")
    for j in ["lun","mar","mer","jeu","ven","sam","dim"]:
        pc.fill(f"input[name=h_{j}_o]","00:00"); pc.fill(f"input[name=h_{j}_f]","23:59")
    pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=Fiche mise à jour", timeout=8000)
    pc.goto(B+"/paris/maison-exemple-bazin-20"); corps=pc.inner_text("body")
    ok("fiche : adresse affichée", "12 rue Exemple, 75018 Paris" in corps)
    ok("fiche : statut ouvert (7j/7 0h–23h59)", "OUVERT" in corps.upper() and "JUSQU'À" in corps.upper().replace("’","'"))
    ok("fiche : 7 lignes d'horaires, aujourd'hui repéré", pc.locator("table tbody tr").count()==7 and "AUJOURD" in corps.upper())
    href=pc.get_by_role("link",name="Itinéraire").first.get_attribute("href") or ""
    ok("fiche : lien itinéraire Google Maps avec l'adresse", href.startswith("https://www.google.com/maps/dir/?api=1&destination=") and "12%20rue%20Exemple" in href, href)
    pg_h=br.new_context().new_page(); pg_h.goto(B+"/paris/atelier-exemple-wax-18")
    ok("démo sans adresse : pas de bouton Itinéraire, horaires présents", pg_h.get_by_role("link",name="Itinéraire").count()==0 and pg_h.locator("table tbody tr").count()==7)
    pg_h.set_viewport_size({"width":390,"height":844}); pg_h.screenshot(path=f"{OUT}/infos_mobile.png", full_page=True)
    pc.set_viewport_size({"width":1280,"height":900}); pc.screenshot(path=f"{OUT}/infos_desktop.png", full_page=True)
    pc.goto(B+"/pro"); base()  # ré-enregistre (champs conservés)
    pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=Fiche mise à jour", timeout=8000)
    # changement de ville : la fiche passe à Aubervilliers, quitte Paris, reste sur la carte
    pc.goto(B+"/pro"); pc.select_option("select[name=ville_id]",label="Aubervilliers"); pc.get_by_role("button",name="Enregistrer").click(); pc.wait_for_selector("text=Votre ville a changé", timeout=8000)
    ok("pro change de ville", "Votre ville a changé" in pc.inner_text("body"))
    r=pc.goto(B+"/aubervilliers/maison-exemple-bazin-20"); ok("fiche dans la nouvelle ville", r.status==200)
    r=pc.goto(B+"/paris/maison-exemple-bazin-20"); ok("ancienne adresse Paris disparue", r.status==404)
    pc.goto(B+"/paris"); ok("Paris -1 couturier", "4 couturiers" in pc.inner_text("body"))
    pc.goto(B+"/aubervilliers"); pc.wait_for_selector(".lify-pin"); ok("Aubervilliers +1 sur la carte", pc.locator(".lify-pin").count()==4, str(pc.locator(".lify-pin").count()))
    # sessions séparées : un login couturier ne coupe pas la session admin du même navigateur
    ctx_mixte=br.new_context(); pm=ctx_mixte.new_page()
    pm.goto(B+"/admin/login"); pm.fill("input[name=mot_de_passe]","test-admin-123"); pm.get_by_role("button",name="Entrer").click(); pm.wait_for_url("**/admin")
    pm.goto(B+"/pro/connexion"); pm.fill("input[name=cle]","LIFY-DEMO-0000-0000-0001"); pm.get_by_role("button",name="Se connecter").click(); pm.wait_for_url("**/pro")
    pm.goto(B+"/admin"); ok("session admin conservée après login pro", pm.url.endswith("/admin") and "Couturiers (" in pm.inner_text("body"))
    pm.goto(B+"/pro"); ok("session pro conservée en parallèle", pm.url.endswith("/pro"))
    ctx_mixte.close()
    pc.screenshot(path=f"{OUT}/pro.png", full_page=True)
    # révocation
    pg.goto(B+"/admin/cles"); pg.get_by_role("button",name="Révoquer").last.click(); pg.wait_for_timeout(700)
    pc3=br.new_context().new_page(); pc3.goto(B+"/pro/connexion"); pc3.fill("input[name=cle]",cle); pc3.get_by_role("button",name="Se connecter").click(); pc3.wait_for_timeout(600)
    ok("clé révoquée refusée","invalide" in pc3.inner_text("body"))
    # mobile
    m=br.new_context(viewport={"width":390,"height":844}, device_scale_factor=2).new_page()
    m.goto(B+"/aubervilliers"); m.wait_for_selector(".lify-pin"); 
    ok("mobile pas de scroll horizontal", m.evaluate("document.documentElement.scrollWidth<=window.innerWidth"))
    m.screenshot(path=f"{OUT}/mobile.png")
    ok("aucune erreur JS page", not errs, str(errs))
    br.close()
bad=[n for n,c in res if not c]; print("\nRESULT", len(res)-len(bad),"/",len(res),"FAIL:",bad)
