//  Směry: [dx, dy] -> vpravo, dolů, vlevo, nahoru
let smery_x = [1, 0, -1, 0]
let smery_y = [0, 1, 0, -1]
let had_x = [2, 1]
let had_y = [2, 2]
let smer_index = 0
let jidlo_x = 0
let jidlo_y = 0
let skore = 0
let high_score = 0
let rychlost = 650
let pauza = false
let bezi_hra = false
let blikani = true
let posledni_krok = 0
let posledni_blik = 0
function vygeneruj_jidlo() {
    let x: number;
    let y: number;
    let kolize: boolean;
    
    while (true) {
        x = randint(0, 4)
        y = randint(0, 4)
        kolize = false
        for (let i = 0; i < had_x.length; i++) {
            if (had_x[i] == x && had_y[i] == y) {
                kolize = true
                break
            }
            
        }
        if (!kolize) {
            jidlo_x = x
            jidlo_y = y
            break
        }
        
    }
}

function vykresli_scenu() {
    basic.clearScreen()
    let jas_jidla = blikani ? 255 : 80
    led.plotBrightness(jidlo_x, jidlo_y, jas_jidla)
    for (let i = 1; i < had_x.length; i++) {
        led.plotBrightness(had_x[i], had_y[i], 120)
    }
    led.plotBrightness(had_x[0], had_y[0], 255)
}

function start_hry() {
    
    had_x = [2, 1]
    had_y = [2, 2]
    smer_index = 0
    skore = 0
    rychlost = 650
    pauza = false
    vygeneruj_jidlo()
    posledni_krok = input.runningTime()
    bezi_hra = true
    vykresli_scenu()
}

function konec_hry(vyhra: boolean) {
    
    bezi_hra = false
    if (vyhra) {
        for (let _ = 0; _ < 3; _++) {
            basic.showIcon(IconNames.Happy)
            basic.pause(200)
            basic.showIcon(IconNames.Diamond)
            basic.pause(200)
        }
    } else {
        basic.showIcon(IconNames.Sad)
        basic.pause(600)
    }
    
    if (skore > high_score) {
        high_score = skore
        basic.showString("REKORD:" + ("" + high_score))
    } else {
        basic.showString("S:" + ("" + skore))
    }
    
    basic.showArrow(ArrowNames.West)
}

//  Ovládání tlačítky
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    if (bezi_hra && !pauza) {
        smer_index = (smer_index - 1) % 4
    } else if (!bezi_hra) {
        start_hry()
    }
    
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    if (bezi_hra && !pauza) {
        smer_index = (smer_index + 1) % 4
    } else if (!bezi_hra) {
        start_hry()
    }
    
})
input.onButtonPressed(Button.AB, function on_button_pressed_ab() {
    
    if (bezi_hra) {
        pauza = !pauza
        if (pauza) {
            basic.showIcon(IconNames.SmallSquare)
        } else {
            posledni_krok = input.runningTime()
            vykresli_scenu()
        }
        
    }
    
})
//  Úvodní obrazovka
basic.showArrow(ArrowNames.West)
//  Hlavní smyčka
basic.forever(function on_forever() {
    let nova_x: any;
    let nova_y: any;
    let sni_jidlo: any;
    let limit: any;
    
    if (!bezi_hra || pauza) {
        return
    }
    
    let nyni = input.runningTime()
    //  Blikání jídla
    if (nyni - posledni_blik >= 180) {
        blikani = !blikani
        posledni_blik = nyni
        vykresli_scenu()
    }
    
    //  Posun hada
    if (nyni - posledni_krok >= rychlost) {
        posledni_krok = nyni
        nova_x = had_x[0] + smery_x[smer_index]
        nova_y = had_y[0] + smery_y[smer_index]
        //  Náraz do zdi
        if (nova_x < 0 || nova_x > 4 || nova_y < 0 || nova_y > 4) {
            konec_hry(false)
            return
        }
        
        //  Náraz do těla
        sni_jidlo = nova_x == jidlo_x && nova_y == jidlo_y
        limit = sni_jidlo ? had_x.length : had_x.length - 1
        for (let i = 0; i < limit; i++) {
            if (had_x[i] == nova_x && had_y[i] == nova_y) {
                konec_hry(false)
                return
            }
            
        }
        had_x.insertAt(0, nova_x)
        had_y.insertAt(0, nova_y)
        if (sni_jidlo) {
            skore += 1
            rychlost = Math.max(220, rychlost - 25)
            if (had_x.length == 25) {
                konec_hry(true)
                return
            }
            
            vygeneruj_jidlo()
        } else {
            _py.py_array_pop(had_x)
            _py.py_array_pop(had_y)
        }
        
        vykresli_scenu()
    }
    
})
