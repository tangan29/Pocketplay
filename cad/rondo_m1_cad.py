"""
RONDO M1 — Parametric Multi-Part CAD Assembly (build123d)
Units: millimeters
Origin: X=0, Y=0 centered on device footprint; Z=0 at rear outer face, +Z toward front glass.
Dimensions: 96.0 x 60.0 x 12.4 mm
"""

from build123d import *

# --- Primary Envelope Parameters ---
BODY_W = 96.0
BODY_H = 60.0
BODY_T = 12.4
CORNER_R = 6.0
EXT_CHAMFER = 0.5

BACKPLATE_T = 1.6
MIDFRAME_TOP_Z = 11.6      # Front bezel rim extends 11.6..12.4 around cover glass
WEB_Z_BOT = 7.2
WEB_Z_TOP = 8.6

# Cover glass & 2.8" 480x320 IPS display (centered at X = -8.5, leaving right deck for tactile keys)
SCREEN_CX = -8.5
SCREEN_CY = 0.0
GLASS_W = 71.0
GLASS_H = 51.0
GLASS_T = 0.8
GLASS_GAP = 0.2            # 0.2 mm perimeter assembly clearance

LCM_W = 68.8
LCM_H = 48.8
LCM_T = 2.8
LCM_Z_BOT = 8.6            # Rests directly on top of midframe web (WEB_Z_TOP)

# Internal Bay (Z = 1.6 .. 7.2 -> 5.6 mm internal cavity height)
BATT_W = 38.0
BATT_H = 40.0
BATT_T = 5.0
BATT_CX = -23.0
BATT_CY = 0.0
BATT_Z_BOT = 1.9           # 0.3 mm foam cushion above backplate; 0.3 mm gap below web

PCB_W = 38.0
PCB_H = 44.0
PCB_T = 1.0
PCB_CX = 21.5
PCB_CY = 0.0
PCB_Z_BOT = 2.0            # Seated on 0.4 mm standoffs above backplate

# ESP32-S31-WROOM-3 exact datasheet footprint: 22.0 x 30.0 x 3.5 mm
S31_W = 22.0
S31_H = 30.0
S31_T = 3.5
S31_CX = 16.0
S31_CY = 6.0
S31_Z_BOT = PCB_Z_BOT + PCB_T  # 3.0 .. 6.5 (0.7 mm clearance under WEB_Z_BOT=7.2)

# Rear RF Polycarbonate Window aligned directly behind ESP32-S31 antenna area
RF_WIN_W = 24.0
RF_WIN_H = 18.0
RF_WIN_CX = 16.0
RF_WIN_CY = 12.0
RF_CLEAR = 0.15

# Corner M1.4 Torx T5 fastener coordinates
SCREW_COORDS = [(-42.0, -24.0), (42.0, -24.0), (-42.0, 24.0), (42.0, 24.0)]


def rounded_plate(w: float, h: float, t: float, r: float, z0: float = 0.0) -> Solid:
    with BuildPart() as p:
        with BuildSketch(Plane.XY.offset(z0)):
            RectangleRounded(w, h, r)
        extrude(amount=t)
    return p.part


# 1. CNC MID-FRAME UNIBODY (Z = 1.6 .. 12.4)
with BuildPart() as mf:
    # Main outer block from Z=1.6 to Z=12.4
    with BuildSketch(Plane.XY.offset(BACKPLATE_T)):
        RectangleRounded(BODY_W, BODY_H, CORNER_R)
    extrude(amount=BODY_T - BACKPLATE_T)

    # Subtle outer top edge chamfer
    top_edges = mf.edges().filter_by(lambda e: abs(e.center().Z - BODY_T) < 0.05)
    chamfer(top_edges, length=EXT_CHAMFER)

    # Cut front display + cover glass pocket (Z = WEB_Z_TOP .. BODY_T)
    with BuildSketch(Plane.XY.offset(WEB_Z_TOP)):
        with Locations((SCREEN_CX, SCREEN_CY)):
            RectangleRounded(GLASS_W + 2 * GLASS_GAP, GLASS_H + 2 * GLASS_GAP, 2.8)
    extrude(amount=BODY_T - WEB_Z_TOP + 0.5, mode=Mode.SUBTRACT)

    # Cut rear electronics + battery cavity (Z = BACKPLATE_T .. WEB_Z_BOT)
    with BuildSketch(Plane.XY.offset(BACKPLATE_T)):
        # Battery pocket
        with Locations((BATT_CX, BATT_CY)):
            RectangleRounded(BATT_W + 1.0, BATT_H + 1.0, 2.0)
        # PCB pocket
        with Locations((PCB_CX, PCB_CY)):
            RectangleRounded(PCB_W + 1.2, PCB_H + 1.2, 2.0)
        # Inter-bay wire channel
        with Locations((-0.5, 0.0)):
            Rectangle(6.0, 14.0)
    extrude(amount=WEB_Z_BOT - BACKPLATE_T, mode=Mode.SUBTRACT)

    # Cut display FPC pass-through slot in the midframe web
    with BuildSketch(Plane.XY.offset(WEB_Z_BOT - 0.2)):
        with Locations((10.0, 0.0)):
            Rectangle(8.0, 14.0)
    extrude(amount=(WEB_Z_TOP - WEB_Z_BOT) + 0.4, mode=Mode.SUBTRACT)

    # Add 4x internal screw boss pillars in corners (Z = BACKPLATE_T .. WEB_Z_BOT)
    with BuildSketch(Plane.XY.offset(BACKPLATE_T)):
        with Locations(*SCREW_COORDS):
            Circle(2.6)
    extrude(amount=WEB_Z_BOT - BACKPLATE_T)

    # Drill M1.4 pilot/clearance holes into corner bosses
    with BuildSketch(Plane.XY.offset(BACKPLATE_T - 0.1)):
        with Locations(*SCREW_COORDS):
            Circle(0.70)
    extrude(amount=4.2, mode=Mode.SUBTRACT)

    # Front tactile deck button bores (Home, Back, Prev, Play, Next) through Z=7.2..12.4
    with BuildSketch(Plane.XY.offset(WEB_Z_BOT - 0.2)):
        with Locations((34.5, 16.0), (41.5, 16.0)):
            Circle(2.9)  # Home & Back (btn radius 2.7 + 0.2 clearance)
        with Locations((38.0, 6.0), (38.0, -14.0)):
            RectangleRounded(9.4, 5.4, 1.5)  # Prev & Next
        with Locations((38.0, -4.0)):
            Circle(4.4)  # Play/Pause hero key
    extrude(amount=(BODY_T - WEB_Z_BOT) + 0.4, mode=Mode.SUBTRACT)

    # Bottom USB-C port cutout (Y = -30.5 .. -21.0, X = 21.5, Z = 2.7 .. 6.4)
    with Locations((PCB_CX, -26.0, 4.55)):
        Box(9.6, 10.0, 3.8, mode=Mode.SUBTRACT)

    # Right edge microSD slot cutout (X = +40.5 .. +48.5, Y = -14.0, Z = 2.65 .. 5.15)
    with Locations((44.5, -14.0, 3.9)):
        Box(8.5, 13.4, 2.5, mode=Mode.SUBTRACT)

    # Top edge button cutouts (Y = +25.0 .. +30.5, Z = 5.0 .. 7.8)
    for bx in (8.0, 17.0, 27.0, 37.0):
        with Locations((bx, 28.0, 6.4)):
            Box(6.6, 6.0, 2.8, mode=Mode.SUBTRACT)

midframe = mf.part
midframe.label = "cnc_midframe"
midframe.color = Color(0.26, 0.27, 0.29)  # Anodized Graphite


# 2. REMOVABLE REAR BACKPLATE (Z = 0.0 .. 1.6) WITH RF WINDOW CUTOUT & TORX COUNTERBORES
with BuildPart() as bp:
    with BuildSketch(Plane.XY):
        RectangleRounded(BODY_W, BODY_H, CORNER_R)
    extrude(amount=BACKPLATE_T)

    bot_edges = bp.edges().filter_by(lambda e: abs(e.center().Z) < 0.05)
    chamfer(bot_edges, length=EXT_CHAMFER)

    # RF Window opening
    with BuildSketch(Plane.XY.offset(-0.1)):
        with Locations((RF_WIN_CX, RF_WIN_CY)):
            RectangleRounded(RF_WIN_W, RF_WIN_H, 2.0)
    extrude(amount=BACKPLATE_T + 0.2, mode=Mode.SUBTRACT)

    # 4x M1.4 screw clearance + counterbore
    with BuildSketch(Plane.XY.offset(-0.1)):
        with Locations(*SCREW_COORDS):
            Circle(0.85)
    extrude(amount=BACKPLATE_T + 0.2, mode=Mode.SUBTRACT)

    with BuildSketch(Plane.XY.offset(-0.05)):
        with Locations(*SCREW_COORDS):
            Circle(1.5)
    extrude(amount=0.85, mode=Mode.SUBTRACT)

backplate = bp.part
backplate.label = "rear_backplate"
backplate.color = Color(0.22, 0.23, 0.25)


# 3. POLYCARBONATE 2.4 GHz RF WINDOW (seats cleanly in backplate cutout with 0.15 mm gap)
rf_window = rounded_plate(
    RF_WIN_W - 2 * RF_CLEAR,
    RF_WIN_H - 2 * RF_CLEAR,
    BACKPLATE_T - 0.1,
    1.8,
    z0=0.05,
)
with BuildPart() as rfw_p:
    rfw_p.part = rf_window
    with BuildSketch(Plane.XY.offset(0.05)):
        with Locations((RF_WIN_CX, RF_WIN_CY)):
            RectangleRounded(RF_WIN_W - 2 * RF_CLEAR, RF_WIN_H - 2 * RF_CLEAR, 1.8)
    # Build directly at target coordinates
rf_window = Pos(RF_WIN_CX, RF_WIN_CY, 0.05) * rounded_plate(
    RF_WIN_W - 2 * RF_CLEAR,
    RF_WIN_H - 2 * RF_CLEAR,
    BACKPLATE_T - 0.1,
    1.8,
)
rf_window.label = "rf_window_pc"
rf_window.color = Color(0.12, 0.12, 0.13)


# 4. 2.8" 480x320 IPS DISPLAY + CAPACITIVE TOUCH MODULE (COTS envelope)
display_mod = Pos(SCREEN_CX, SCREEN_CY, LCM_Z_BOT) * rounded_plate(LCM_W, LCM_H, LCM_T, 1.5)
display_mod.label = "display_2_8_ips"
display_mod.color = Color(0.14, 0.19, 0.26)


# 5. FLUSH CHEMICALLY STRENGTHENED COVER GLASS (Z = 11.6 .. 12.4)
cover_glass = Pos(SCREEN_CX, SCREEN_CY, MIDFRAME_TOP_Z) * rounded_plate(GLASS_W, GLASS_H, GLASS_T, 2.5)
cover_glass.label = "cover_glass"
cover_glass.color = Color(0.07, 0.08, 0.09)


# 6. 1800 mAh PRISMATIC LIPO BATTERY (COTS envelope)
lipo_battery = Pos(BATT_CX, BATT_CY, BATT_Z_BOT) * rounded_plate(BATT_W, BATT_H, BATT_T, 1.5)
lipo_battery.label = "lipo_battery_1800mah"
lipo_battery.color = Color(0.24, 0.34, 0.28)


# 7. 4-LAYER MAIN PCBA (Z = 2.0 .. 3.0)
main_pcba = Pos(PCB_CX, PCB_CY, PCB_Z_BOT) * rounded_plate(PCB_W, PCB_H, PCB_T, 1.5)
main_pcba.label = "main_pcba_4layer"
main_pcba.color = Color(0.10, 0.29, 0.20)


# 8. ESP32-S31-WROOM-3 MODULE (22.0 x 30.0 x 3.5 mm)
esp32_s31 = Pos(S31_CX, S31_CY, S31_Z_BOT) * Box(
    S31_W, S31_H, S31_T, align=(Align.CENTER, Align.CENTER, Align.MIN)
)
esp32_s31.label = "esp32_s31_wroom3"
esp32_s31.color = Color(0.55, 0.56, 0.58)


# 9. USB-C 16-PIN RECEPTACLE (bottom edge of PCB, Y = -29.2 .. -22.0, Z = 3.0 .. 6.1)
usbc_port = Pos(PCB_CX, -PCB_H / 2 - 3.6, PCB_Z_BOT + PCB_T) * rounded_plate(
    8.9, 7.2, 3.1, 1.2
)
usbc_port.label = "usbc_receptacle"
usbc_port.color = Color(0.62, 0.63, 0.65)


# 10. PUSH-PUSH microSD SLOT (right edge of PCB, X = 28.5 .. 41.5, Y = -20.3 .. -7.7, Z = 3.0 .. 4.8)
microsd_slot = Pos(PCB_CX + PCB_W / 2 - 5.5, -14.0, PCB_Z_BOT + PCB_T) * Box(
    13.0, 12.6, 1.8, align=(Align.CENTER, Align.CENTER, Align.MIN)
)
microsd_slot.label = "microsd_slot"
microsd_slot.color = Color(0.58, 0.59, 0.61)


# 11. FRONT TACTILE KEYCAPS (seated in midframe bores, protruding 0.4 mm proud of front face)
def make_round_key(name: str, cx: float, cy: float, r: float, col: Color) -> Solid:
    with BuildPart() as k:
        with BuildSketch(Plane.XY.offset(8.8)):
            Circle(r)
        extrude(amount=4.0)  # 8.8 .. 12.8 (0.4 mm proud of 12.4 face)
        top_e = k.edges().filter_by(lambda e: abs(e.center().Z - 12.8) < 0.05)
        chamfer(top_e, length=0.3)
    k.part.label = name
    k.part.color = col
    return Pos(cx, cy, 0) * k.part


def make_rect_key(name: str, cx: float, cy: float, w: float, h: float, col: Color) -> Solid:
    with BuildPart() as k:
        with BuildSketch(Plane.XY.offset(8.8)):
            RectangleRounded(w, h, 1.2)
        extrude(amount=4.0)
        top_e = k.edges().filter_by(lambda e: abs(e.center().Z - 12.8) < 0.05)
        chamfer(top_e, length=0.3)
    k.part.label = name
    k.part.color = col
    return Pos(cx, cy, 0) * k.part


dark_key = Color(0.16, 0.16, 0.18)
amber_key = Color(0.85, 0.42, 0.15)

btn_home = make_round_key("btn_home", 34.5, 16.0, 2.65, dark_key)
btn_back = make_round_key("btn_back", 41.5, 16.0, 2.65, dark_key)
btn_prev = make_rect_key("btn_prev", 38.0, 6.0, 8.9, 4.9, dark_key)
btn_play = make_round_key("btn_play_pause", 38.0, -4.0, 4.15, amber_key)
btn_next = make_rect_key("btn_next", 38.0, -14.0, 8.9, 4.9, dark_key)


# 12. TOP EDGE BUTTONS (Vol-, Vol+, Hold, Power) protruding 0.8 mm proud of Y=+30.0
def make_top_btn(name: str, cx: float, col: Color) -> Solid:
    b = Pos(cx, BODY_H / 2 - 1.5, 6.4) * Box(
        6.1, 4.6, 2.3, align=(Align.CENTER, Align.CENTER, Align.CENTER)
    )
    b.label = name
    b.color = col
    return b


btn_vol_down = make_top_btn("btn_vol_down", 8.0, dark_key)
btn_vol_up = make_top_btn("btn_vol_up", 17.0, dark_key)
btn_hold = make_top_btn("btn_hold_switch", 27.0, dark_key)
btn_power = make_top_btn("btn_power", 37.0, amber_key)


# 13. 4x M1.4 TORX T5 FASTENERS (Z = 0.05 .. 4.0)
screws = []
for idx, (sx, sy) in enumerate(SCREW_COORDS, start=1):
    with BuildPart() as sc:
        with BuildSketch(Plane.XY.offset(0.05)):
            Circle(1.35)
        extrude(amount=0.7)
        with BuildSketch(Plane.XY.offset(0.75)):
            Circle(0.65)
        extrude(amount=3.0)
    sc.part.label = f"torx_t5_screw_{idx}"
    sc.part.color = Color(0.65, 0.66, 0.68)
    screws.append(Pos(sx, sy, 0) * sc.part)


# Assemble flat single-level compound so every label & color survives STEP export
children = [
    midframe,
    backplate,
    rf_window,
    display_mod,
    cover_glass,
    lipo_battery,
    main_pcba,
    esp32_s31,
    usbc_port,
    microsd_slot,
    btn_home,
    btn_back,
    btn_prev,
    btn_play,
    btn_next,
    btn_vol_down,
    btn_vol_up,
    btn_hold,
    btn_power,
    *screws,
]

# Verify validity of all solids
for child in children:
    assert child.is_valid, f"Invalid solid: {child.label}"

assembly = Compound(children=children)
assembly.label = "rondo_m1_assembly"

export_step(assembly, "/home/adam/workspace/rondo_m1_assembly.step")
print(f"Exported {len(children)} parts to /home/adam/workspace/rondo_m1_assembly.step")
