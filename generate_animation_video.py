import os
import sys
import math
import subprocess
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

def create_hero_animation():
    WIDTH = 1280
    HEIGHT = 720
    FPS = 30
    TOTAL_SECONDS = 15
    TOTAL_FRAMES = TOTAL_SECONDS * FPS

    print(f"Generating {TOTAL_FRAMES} frames ({TOTAL_SECONDS}s at {FPS}fps)...")

    # Load source images
    img_window_raw = cv2.imread('assets/scene_khirki_window.jpg')
    img_man_raw = cv2.imread('assets/scene_eating_man.jpg')
    img_closeup_raw = cv2.imread('assets/scene_eating_closeup.jpg')

    img_window = cv2.resize(img_window_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_man = cv2.resize(img_man_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_closeup = cv2.resize(img_closeup_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)

    # Fonts
    font_title_large = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 50)
    font_title_med = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 36)
    font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 24)
    font_sub_small = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)
    font_price = ImageFont.truetype(r'C:\Windows\Fonts\arialbd.ttf', 26)
    font_badge = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 20)

    # Steam streams configuration
    steam_streams_man = [
        {'x': 460, 'y': 510, 'spread': 35, 'speed': 2.4, 'size': 24, 'sway': 20, 'phase': 0.0},
        {'x': 510, 'y': 490, 'spread': 30, 'speed': 2.8, 'size': 20, 'sway': 25, 'phase': 1.2},
        {'x': 650, 'y': 550, 'spread': 25, 'speed': 2.6, 'size': 22, 'sway': 18, 'phase': 2.5},
        {'x': 690, 'y': 530, 'spread': 25, 'speed': 2.2, 'size': 26, 'sway': 22, 'phase': 3.8},
        {'x': 570, 'y': 440, 'spread': 20, 'speed': 3.0, 'size': 18, 'sway': 15, 'phase': 4.9},
    ]

    steam_streams_closeup = [
        {'x': 520, 'y': 470, 'spread': 25, 'speed': 2.6, 'size': 26, 'sway': 22, 'phase': 0.5},
        {'x': 580, 'y': 450, 'spread': 20, 'speed': 3.1, 'size': 22, 'sway': 25, 'phase': 1.8},
        {'x': 640, 'y': 510, 'spread': 30, 'speed': 2.8, 'size': 28, 'sway': 20, 'phase': 3.1},
        {'x': 700, 'y': 490, 'spread': 25, 'speed': 2.3, 'size': 24, 'sway': 18, 'phase': 4.4},
        {'x': 780, 'y': 530, 'spread': 20, 'speed': 2.5, 'size': 20, 'sway': 15, 'phase': 2.2},
    ]

    # Pre-render wooden shutter texture for the Khirki window
    shutter_left = np.zeros((HEIGHT, WIDTH // 2, 3), dtype=np.uint8)
    shutter_right = np.zeros((HEIGHT, WIDTH // 2, 3), dtype=np.uint8)

    for y in range(HEIGHT):
        for x in range(WIDTH // 2):
            grain = int(18 * math.sin(y * 0.12 + math.sin(x * 0.05) * 4))
            v = max(0, min(255, 45 + grain + (x % 40 < 4) * 20))
            shutter_left[y, x] = (max(0, v - 15), max(0, int(v * 1.1)), min(255, int(v * 1.8)))
            shutter_right[y, x] = (max(0, v - 15), max(0, int(v * 1.1)), min(255, int(v * 1.8)))

    def draw_shutter_ornaments(shutter, is_left=True):
        h, w = shutter.shape[:2]
        cv2.rectangle(shutter, (15, 15), (w - 15, h - 15), (20, 60, 110), 8)
        cv2.rectangle(shutter, (35, 35), (w - 35, h // 2 - 15), (15, 45, 80), 5)
        cv2.rectangle(shutter, (35, h // 2 + 15), (w - 35, h - 35), (15, 45, 80), 5)
        hinge_x = 25 if is_left else w - 45
        for hy in [100, h // 2, h - 120]:
            cv2.rectangle(shutter, (hinge_x, hy - 25), (hinge_x + 20, hy + 25), (30, 140, 200), -1)
            cv2.circle(shutter, (hinge_x + 10, hy), 4, (10, 50, 80), -1)
        handle_x = w - 45 if is_left else 35
        handle_y = h // 2
        cv2.circle(shutter, (handle_x, handle_y), 24, (30, 150, 220), 6)
        cv2.circle(shutter, (handle_x, handle_y - 20), 8, (20, 100, 160), -1)

    draw_shutter_ornaments(shutter_left, is_left=True)
    draw_shutter_ornaments(shutter_right, is_left=False)

    def draw_steam(frame, streams, t, intensity=1.0):
        steam_overlay = np.zeros_like(frame, dtype=np.uint8)
        for s in streams:
            for p in range(12):
                pt = (t * s['speed'] + p * 0.45 + s['phase']) % 4.0
                progress = pt / 4.0
                py = int(s['y'] - progress * 240)
                px = int(s['x'] + math.sin(progress * 5.0 + s['phase'] + t * 2.0) * s['sway'] + math.sin(p * 2.5) * 8)
                radius = int(s['size'] * (1.0 + progress * 2.2))
                alpha = math.sin(progress * math.pi) * 0.38 * intensity
                if 0 <= py < HEIGHT and 0 <= px < WIDTH and alpha > 0.01:
                    color_val = int(245 * alpha)
                    cv2.circle(steam_overlay, (px, py), radius, (color_val, int(color_val * 0.98), int(color_val * 0.95)), -1)
        steam_overlay = cv2.GaussianBlur(steam_overlay, (41, 41), 0)
        return cv2.add(frame, steam_overlay)

    # Start ffmpeg process with piped stdin
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    output_mp4 = os.path.abspath('assets/khirki_hero_video.mp4')

    cmd = [
        ffmpeg_exe,
        '-y',
        '-f', 'rawvideo',
        '-vcodec', 'rawvideo',
        '-s', f'{WIDTH}x{HEIGHT}',
        '-pix_fmt', 'bgr24',
        '-r', str(FPS),
        '-i', '-',
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-preset', 'fast',
        '-crf', '22',
        '-movflags', '+faststart',
        output_mp4
    ]

    print("Launching ffmpeg encoder process...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    print("Rendering video scenes and streaming frames to ffmpeg...")

    try:
        for f in range(TOTAL_FRAMES):
            t = f / FPS

            frame = np.zeros((HEIGHT, WIDTH, 3), dtype=np.uint8)

            # SCENE 1: Khirki Window Opening & Welcome Greeting (0.0s - 3.8s)
            if t < 3.8:
                zoom = 1.0 + (t / 3.8) * 0.08
                M_zoom = cv2.getRotationMatrix2D((WIDTH // 2, HEIGHT // 2), 0, zoom)
                bg = cv2.warpAffine(img_window, M_zoom, (WIDTH, HEIGHT))

                shutter_progress = max(0.0, min(1.0, (t - 0.4) / 1.8))
                ease = 0.5 * (1.0 - math.cos(shutter_progress * math.pi))
                current_w = int((WIDTH // 2) * (1.0 - ease))

                frame = bg.copy()

                if current_w > 0:
                    left_resized = cv2.resize(shutter_left, (current_w, HEIGHT))
                    frame[:, :current_w] = left_resized
                    
                    right_resized = cv2.resize(shutter_right, (current_w, HEIGHT))
                    frame[:, WIDTH - current_w:] = right_resized

                    center_gap = WIDTH - 2 * current_w
                    if 0 < center_gap < WIDTH:
                        glow_overlay = np.zeros_like(frame)
                        glow_intensity = math.sin(shutter_progress * math.pi) * 0.8
                        cv2.rectangle(glow_overlay, (current_w - 20, 0), (WIDTH - current_w + 20, HEIGHT), 
                                      (int(100 * glow_intensity), int(200 * glow_intensity), int(255 * glow_intensity)), -1)
                        glow_overlay = cv2.GaussianBlur(glow_overlay, (61, 61), 0)
                        frame = cv2.add(frame, glow_overlay)

                cv2.rectangle(frame, (0, 0), (WIDTH - 1, HEIGHT - 1), (15, 60, 110), 16)
                cv2.rectangle(frame, (16, 16), (WIDTH - 17, HEIGHT - 17), (30, 140, 220), 4)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                draw = ImageDraw.Draw(pil_img)

                if t >= 1.2:
                    text_alpha = min(1.0, (t - 1.2) / 0.8)
                    if t > 3.2:
                        text_alpha = max(0.0, (3.8 - t) / 0.6)

                    banner_w, banner_h = 780, 160
                    bx = (WIDTH - banner_w) // 2
                    by = HEIGHT // 2 - 80
                    
                    card_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                    card_draw = ImageDraw.Draw(card_overlay)
                    card_alpha = int(220 * text_alpha)
                    card_draw.rounded_rectangle([bx, by, bx + banner_w, by + banner_h], radius=24, 
                                                fill=(20, 15, 12, card_alpha), outline=(230, 180, 50, int(240 * text_alpha)), width=3)
                    pil_img = Image.alpha_composite(pil_img.convert('RGBA'), card_overlay).convert('RGB')
                    draw = ImageDraw.Draw(pil_img)

                    t1 = "✨ WELCOME TO KHIRKI WALA ✨"
                    bbox1 = draw.textbbox((0, 0), t1, font=font_title_large)
                    w1 = bbox1[2] - bbox1[0]
                    draw.text(((WIDTH - w1) // 2 + 2, by + 22), t1, font=font_title_large, fill=(0, 0, 0))
                    draw.text(((WIDTH - w1) // 2, by + 20), t1, font=font_title_large, fill=(255, 215, 0))

                    t2 = "Piping Hot Chole Bhature • Thick Kulhad Lassi • Pure Veg"
                    bbox2 = draw.textbbox((0, 0), t2, font=font_sub)
                    w2 = bbox2[2] - bbox2[0]
                    draw.text(((WIDTH - w2) // 2, by + 95), t2, font=font_sub, fill=(255, 245, 225))

                frame = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

            # SCENE 2: Specialty Menu Card Highlights (3.8s - 7.0s)
            elif t < 7.0:
                rel_t = t - 3.8
                fade_in = min(1.0, rel_t / 0.6)
                fade_out = 1.0 if rel_t < 2.6 else max(0.0, (3.2 - rel_t) / 0.6)
                opacity = min(fade_in, fade_out)

                M_pan = np.float32([[1, 0, -int(rel_t * 12)], [0, 1, -int(rel_t * 6)]])
                bg = cv2.warpAffine(img_man, M_pan, (WIDTH, HEIGHT))
                bg_blurred = cv2.GaussianBlur(bg, (15, 15), 0)
                bg_overlay = cv2.addWeighted(bg_blurred, 0.45, np.zeros_like(bg), 0.55, 0)

                pil_img = Image.fromarray(cv2.cvtColor(bg_overlay, cv2.COLOR_BGR2RGB))
                card_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                card_draw = ImageDraw.Draw(card_overlay)

                mw, mh = 980, 480
                mx = (WIDTH - mw) // 2
                my = (HEIGHT - mh) // 2
                card_draw.rounded_rectangle([mx, my, mx + mw, my + mh], radius=28,
                                            fill=(18, 12, 10, int(225 * opacity)),
                                            outline=(245, 195, 60, int(250 * opacity)), width=3)

                header_text = "🍽️ KHIRKI WALA SIGNATURE MENU"
                h_bbox = card_draw.textbbox((0, 0), header_text, font=font_title_med)
                card_draw.text(((WIDTH - (h_bbox[2] - h_bbox[0])) // 2, my + 25), header_text, 
                               font=font_title_med, fill=(255, 215, 0, int(255 * opacity)))

                tagline = "Official Counter Rates • Authentic Amritsari Recipe • 100% Pure Desi Swad"
                tag_bbox = card_draw.textbbox((0, 0), tagline, font=font_sub_small)
                card_draw.text(((WIDTH - (tag_bbox[2] - tag_bbox[0])) // 2, my + 78), tagline, 
                               font=font_sub_small, fill=(220, 220, 220, int(220 * opacity)))

                menu_items = [
                    ("👑 Chole Bhature (2 Pcs Special)", "₹100", "2 Puffed bhature, pindi chole, pickled onion & chutney", mx + 40, my + 130),
                    ("🍛 Chole + Basmati Rice Bowl", "₹100", "Long-grain fragrant rice topped with slow-cooked dark chole", mx + 510, my + 130),
                    ("🌟 Special Combo (Rice + Bhatura)", "₹150", "Fragrant chole rice + 1 fresh golden bhatura & salad", mx + 40, my + 280),
                    ("🥛 Kulhad Wali Special Lassi", "₹70", "Thick sweet curd lassi crowned with creamy rich malai in clay cup", mx + 510, my + 280),
                ]

                for name, price, desc, item_x, item_y in menu_items:
                    card_draw.rounded_rectangle([item_x, item_y, item_x + 430, item_y + 115], radius=16,
                                                fill=(35, 25, 20, int(200 * opacity)),
                                                outline=(220, 70, 70, int(200 * opacity)), width=2)
                    card_draw.text((item_x + 16, item_y + 14), name, font=font_sub, fill=(255, 255, 255, int(255 * opacity)))
                    card_draw.rounded_rectangle([item_x + 335, item_y + 12, item_x + 415, item_y + 48], radius=10,
                                                fill=(220, 38, 38, int(240 * opacity)))
                    card_draw.text((item_x + 343, item_y + 14), price, font=font_price, fill=(255, 255, 255, int(255 * opacity)))
                    card_draw.text((item_x + 16, item_y + 55), desc, font=font_sub_small, fill=(210, 200, 190, int(220 * opacity)))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), card_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            # SCENE 3: Boy Sitting at Table, Steaming Food & Breaking Bhatura (7.0s - 11.0s)
            elif t < 11.0:
                rel_t = t - 7.0
                zoom = 1.0 + rel_t * 0.04
                center_x = int(WIDTH * 0.46)
                center_y = int(HEIGHT * 0.58)
                M = cv2.getRotationMatrix2D((center_x, center_y), 0, zoom)
                scene_frame = cv2.warpAffine(img_man, M, (WIDTH, HEIGHT))

                if rel_t < 0.6:
                    alpha = rel_t / 0.6
                    scene_frame = cv2.addWeighted(scene_frame, alpha, img_man, 1.0 - alpha, 0)

                frame = draw_steam(scene_frame, steam_streams_man, t, intensity=1.1)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                badge_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                b_draw = ImageDraw.Draw(badge_overlay)

                badge_y = 45
                b_draw.rounded_rectangle([40, badge_y, 440, badge_y + 50], radius=25,
                                         fill=(185, 28, 28, 230), outline=(255, 215, 0, 240), width=2)
                b_draw.text((60, badge_y + 12), "🔥 Kadhai Se Nikle Garam Bhature", font=font_badge, fill=(255, 255, 255))

                b_draw.rounded_rectangle([WIDTH - 420, badge_y, WIDTH - 40, badge_y + 50], radius=25,
                                         fill=(20, 20, 20, 220), outline=(255, 215, 0, 240), width=2)
                b_draw.text((WIDTH - 395, badge_y + 12), "✨ Asli Amritsari Khushboo", font=font_badge, fill=(255, 225, 100))

                cap_w, cap_h = 720, 56
                cap_x = (WIDTH - cap_w) // 2
                cap_y = HEIGHT - 85
                b_draw.rounded_rectangle([cap_x, cap_y, cap_x + cap_w, cap_y + cap_h], radius=28,
                                         fill=(10, 10, 10, 220), outline=(230, 60, 60, 240), width=2)
                caption_text = "Kurkure Bhature Ki Pehli Bite — Swad Jo Dil Jeet Le ❤️"
                c_bbox = b_draw.textbbox((0, 0), caption_text, font=font_sub)
                b_draw.text(((WIDTH - (c_bbox[2] - c_bbox[0])) // 2, cap_y + 14), caption_text, font=font_sub, fill=(255, 240, 220))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), badge_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            # SCENE 4: Close-up Savoring, Dipping & Eating with Aroma (11.0s - 15.0s)
            else:
                rel_t = t - 11.0
                zoom = 1.0 + rel_t * 0.035
                center_x = int(WIDTH * 0.52)
                center_y = int(HEIGHT * 0.52)
                M = cv2.getRotationMatrix2D((center_x, center_y), 0, zoom)
                scene_frame = cv2.warpAffine(img_closeup, M, (WIDTH, HEIGHT))

                if rel_t < 0.7:
                    alpha = rel_t / 0.7
                    scene_frame = cv2.addWeighted(scene_frame, alpha, img_man, 1.0 - alpha, 0)

                if rel_t > 3.4:
                    loop_alpha = (rel_t - 3.4) / 0.6
                    scene_frame = cv2.addWeighted(img_window, loop_alpha, scene_frame, 1.0 - loop_alpha, 0)

                frame = draw_steam(scene_frame, steam_streams_closeup, t, intensity=1.2)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                badge_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                b_draw = ImageDraw.Draw(badge_overlay)

                badge_y = 45
                b_draw.rounded_rectangle([(WIDTH - 480) // 2, badge_y, (WIDTH + 480) // 2, badge_y + 50], radius=25,
                                         fill=(185, 28, 28, 230), outline=(255, 215, 0, 240), width=2)
                top_text = "😋 Har Bite Mein Asli Masalon Ka Zaika"
                tb_box = b_draw.textbbox((0, 0), top_text, font=font_badge)
                b_draw.text(((WIDTH - (tb_box[2] - tb_box[0])) // 2, badge_y + 12), top_text, font=font_badge, fill=(255, 255, 255))

                cap_w, cap_h = 660, 56
                cap_x = (WIDTH - cap_w) // 2
                cap_y = HEIGHT - 85
                b_draw.rounded_rectangle([cap_x, cap_y, cap_x + cap_w, cap_y + cap_h], radius=28,
                                         fill=(10, 10, 10, 230), outline=(255, 215, 0, 240), width=2)
                cta_text = "Aaj Hi Aaiye Khirki Wala Ya Call Karein: 9501441144"
                cta_box = b_draw.textbbox((0, 0), cta_text, font=font_sub)
                b_draw.text(((WIDTH - (cta_box[2] - cta_box[0])) // 2, cap_y + 14), cta_text, font=font_sub, fill=(255, 220, 50))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), badge_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            # Write raw BGR bytes directly to ffmpeg
            proc.stdin.write(frame.tobytes())

            if f % 45 == 0:
                print(f"Rendered frame {f}/{TOTAL_FRAMES} ({f/TOTAL_FRAMES*100:.1f}%)")

        proc.stdin.close()
        stderr_output = proc.stderr.read().decode('utf-8', errors='ignore')
        proc.wait()

        if proc.returncode != 0:
            print("FFmpeg error:", stderr_output)
            raise RuntimeError(f"FFmpeg exited with error code {proc.returncode}")

        print(f"SUCCESS! Video animation created at: {output_mp4} (Size: {os.path.getsize(output_mp4):,} bytes)")

    except Exception as e:
        if proc.poll() is None:
            proc.kill()
        raise e

if __name__ == '__main__':
    create_hero_animation()
