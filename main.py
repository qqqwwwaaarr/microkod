# Směry: [dx, dy] -> vpravo, dolů, vlevo, nahoru
smery_x = [1, 0, -1, 0]
smery_y = [0, 1, 0, -1]

had_x = [2, 1]
had_y = [2, 2]
smer_index = 0
jidlo_x = 0
jidlo_y = 0
skore = 0
high_score = 0
rychlost = 650
pauza = False
bezi_hra = False
blikani = True
posledni_krok = 0
posledni_blik = 0

def vygeneruj_jidlo():
    global jidlo_x, jidlo_y
    while True:
        x = randint(0, 4)
        y = randint(0, 4)
        kolize = False
        for i in range(len(had_x)):
            if had_x[i] == x and had_y[i] == y:
                kolize = True
                break
        if not kolize:
            jidlo_x = x
            jidlo_y = y
            break

def vykresli_scenu():
    basic.clear_screen()
    jas_jidla = 255 if blikani else 80
    led.plot_brightness(jidlo_x, jidlo_y, jas_jidla)
    for i in range(1, len(had_x)):
        led.plot_brightness(had_x[i], had_y[i], 120)
    led.plot_brightness(had_x[0], had_y[0], 255)

def start_hry():
    global had_x, had_y, smer_index, skore, rychlost, pauza, bezi_hra, posledni_krok
    had_x = [2, 1]
    had_y = [2, 2]
    smer_index = 0
    skore = 0
    rychlost = 650
    pauza = False
    vygeneruj_jidlo()
    posledni_krok = input.running_time()
    bezi_hra = True
    vykresli_scenu()

def konec_hry(vyhra: bool):
    global bezi_hra, high_score
    bezi_hra = False
    if vyhra:
        for _ in range(3):
            basic.show_icon(IconNames.HAPPY)
            basic.pause(200)
            basic.show_icon(IconNames.DIAMOND)
            basic.pause(200)
    else:
        basic.show_icon(IconNames.SAD)
        basic.pause(600)

    if skore > high_score:
        high_score = skore
        basic.show_string("REKORD:" + str(high_score))
    else:
        basic.show_string("S:" + str(skore))
    basic.show_arrow(ArrowNames.WEST)

# Ovládání tlačítky
def on_button_pressed_a():
    global smer_index
    if bezi_hra and not pauza:
        smer_index = (smer_index - 1) % 4
    elif not bezi_hra:
        start_hry()
input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global smer_index
    if bezi_hra and not pauza:
        smer_index = (smer_index + 1) % 4
    elif not bezi_hra:
        start_hry()
input.on_button_pressed(Button.B, on_button_pressed_b)

def on_button_pressed_ab():
    global pauza, posledni_krok
    if bezi_hra:
        pauza = not pauza
        if pauza:
            basic.show_icon(IconNames.SMALL_SQUARE)
        else:
            posledni_krok = input.running_time()
            vykresli_scenu()
input.on_button_pressed(Button.AB, on_button_pressed_ab)

# Úvodní obrazovka
basic.show_arrow(ArrowNames.WEST)

# Hlavní smyčka
def on_forever():
    global blikani, posledni_blik, posledni_krok, skore, rychlost
    if not bezi_hra or pauza:
        return

    nyni = input.running_time()

    # Blikání jídla
    if nyni - posledni_blik >= 180:
        blikani = not blikani
        posledni_blik = nyni
        vykresli_scenu()

    # Posun hada
    if nyni - posledni_krok >= rychlost:
        posledni_krok = nyni
        nova_x = had_x[0] + smery_x[smer_index]
        nova_y = had_y[0] + smery_y[smer_index]

        # Náraz do zdi
        if nova_x < 0 or nova_x > 4 or nova_y < 0 or nova_y > 4:
            konec_hry(False)
            return

        # Náraz do těla
        sni_jidlo = (nova_x == jidlo_x and nova_y == jidlo_y)
        limit = len(had_x) if sni_jidlo else len(had_x) - 1
        for i in range(limit):
            if had_x[i] == nova_x and had_y[i] == nova_y:
                konec_hry(False)
                return

        had_x.insert(0, nova_x)
        had_y.insert(0, nova_y)

        if sni_jidlo:
            skore += 1
            rychlost = max(220, rychlost - 25)
            if len(had_x) == 25:
                konec_hry(True)
                return
            vygeneruj_jidlo()
        else:
            had_x.pop()
            had_y.pop()

        vykresli_scenu()

basic.forever(on_forever)