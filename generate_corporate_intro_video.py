import os
import math
import subprocess
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

def create_corporate_intro():
    WIDTH = 1280
    HEIGHT = 720
    FPS = 30
    TOTAL_SECONDS = 11.5
    TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)

    print(f"Generating corporate intro: {TOTAL_FRAMES} frames ({TOTAL_SECONDS}s at {FPS}fps)...")

    # Load source images
    img_closed_raw = cv2.imread('assets/scene_closed_khirki.jpg')
    img_window_raw = cv2.imread('assets/scene_khirki_window.jpg')
    img_man_raw = cv2.imread('assets/scene_eating_man.jpg')
    img_closeup_raw = cv2.imread('assets/scene_eating_closeup.jpg')
    img_wah_raw = cv2.imread('assets/scene_eating_wah.jpg')

    img_closed = cv2.resize(img_closed_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_window = cv2.resize(img_window_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_man = cv2.resize(img_man_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_closeup = cv2.resize(img_closeup_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
    img_wah = cv2.resize(img_wah_raw, (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)

    # Fonts
    font_hero_logo = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 64)
    font_hero_welcome = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 48)
    font_title_med = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 38)
    font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 24)
    font_sub_small = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)
    font_badge = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 22)
    font_wah = ImageFont.truetype(r'C:\Windows\Fonts\georgiab.ttf', 54)

    # Steam emitter configurations
    steam_streams_man = [
        {'x': 460, 'y': 510, 'speed': 2.5, 'size': 24, 'sway': 20, 'phase': 0.0},
        {'x': 510, 'y': 490, 'speed': 2.8, 'size': 20, 'sway': 24, 'phase': 1.2},
        {'x': 650, 'y': 550, 'speed': 2.6, 'size': 22, 'sway': 18, 'phase': 2.5},
        {'x': 690, 'y': 530, 'speed': 2.2, 'size': 26, 'sway': 22, 'phase': 3.8},
        {'x': 570, 'y': 440, 'speed': 3.0, 'size': 18, 'sway': 15, 'phase': 4.9},
    ]

    steam_streams_closeup = [
        {'x': 520, 'y': 470, 'speed': 2.6, 'size': 26, 'sway': 22, 'phase': 0.5},
        {'x': 580, 'y': 450, 'speed': 3.1, 'size': 22, 'sway': 25, 'phase': 1.8},
        {'x': 640, 'y': 510, 'speed': 2.8, 'size': 28, 'sway': 20, 'phase': 3.1},
        {'x': 700, 'y': 490, 'speed': 2.3, 'size': 24, 'sway': 18, 'phase': 4.4},
        {'x': 780, 'y': 530, 'speed': 2.5, 'size': 20, 'sway': 15, 'phase': 2.2},
    ]

    steam_streams_wah = [
        {'x': 480, 'y': 540, 'speed': 2.2, 'size': 24, 'sway': 18, 'phase': 0.8},
        {'x': 550, 'y': 510, 'speed': 2.7, 'size': 26, 'sway': 22, 'phase': 2.1},
        {'x': 620, 'y': 530, 'speed': 2.4, 'size': 22, 'sway': 20, 'phase': 3.4},
    ]

    # Crop left & right shutters from the closed window photo
    half_w = WIDTH // 2
    shutter_left = img_closed[:, :half_w].copy()
    shutter_right = img_closed[:, half_w:].copy()

    # Draw procedural steam
    def draw_steam(frame, streams, t, intensity=1.0):
        steam_overlay = np.zeros_like(frame, dtype=np.uint8)
        for s in streams:
            for p in range(12):
                pt = (t * s['speed'] + p * 0.45 + s['phase']) % 4.0
                progress = pt / 4.0
                py = int(s['y'] - progress * 230)
                px = int(s['x'] + math.sin(progress * 5.0 + s['phase'] + t * 2.0) * s['sway'] + math.sin(p * 2.5) * 8)
                radius = int(s['size'] * (1.0 + progress * 2.2))
                alpha = math.sin(progress * math.pi) * 0.38 * intensity
                if 0 <= py < HEIGHT and 0 <= px < WIDTH and alpha > 0.01:
                    color_val = int(245 * alpha)
                    cv2.circle(steam_overlay, (px, py), radius, (color_val, int(color_val * 0.98), int(color_val * 0.95)), -1)
        steam_overlay = cv2.GaussianBlur(steam_overlay, (41, 41), 0)
        return cv2.add(frame, steam_overlay)

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    output_mp4 = os.path.abspath('assets/khirki_intro_welcome.mp4')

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
        '-crf', '25',
        '-movflags', '+faststart',
        output_mp4
    ]

    print("Launching ffmpeg for intro video...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    try:
        for f in range(TOTAL_FRAMES):
            t = f / FPS

            frame = np.zeros((HEIGHT, WIDTH, 3), dtype=np.uint8)

            # =========================================================
            # STAGE 1: KHIRKI CLOSED -> SHUTTERS OPEN -> WELCOME (0.0s - 3.2s)
            # =========================================================
            if t < 3.2:
                # Background inside the opened window
                zoom = 1.0 + (t / 3.2) * 0.05
                M_zoom = cv2.getRotationMatrix2D((half_w, HEIGHT // 2), 0, zoom)
                bg = cv2.warpAffine(img_window, M_zoom, (WIDTH, HEIGHT))

                # Shutter opening logic: start closed until t=0.6s, then swing open from 0.6s to 2.2s
                shutter_progress = max(0.0, min(1.0, (t - 0.6) / 1.6))
                # Smooth cubic easeInOut
                ease = 0.5 * (1.0 - math.cos(shutter_progress * math.pi))
                current_w = int(half_w * (1.0 - ease))

                frame = bg.copy()

                if current_w > 0:
                    left_resized = cv2.resize(shutter_left, (current_w, HEIGHT))
                    frame[:, :current_w] = left_resized

                    right_resized = cv2.resize(shutter_right, (current_w, HEIGHT))
                    frame[:, WIDTH - current_w:] = right_resized

                    # Light beam radiating from center gap
                    center_gap = WIDTH - 2 * current_w
                    if 0 < center_gap < WIDTH:
                        glow_overlay = np.zeros_like(frame)
                        glow_intensity = math.sin(shutter_progress * math.pi) * 0.95
                        cv2.rectangle(glow_overlay, (current_w - 25, 0), (WIDTH - current_w + 25, HEIGHT),
                                      (int(110 * glow_intensity), int(210 * glow_intensity), int(255 * glow_intensity)), -1)
                        glow_overlay = cv2.GaussianBlur(glow_overlay, (61, 61), 0)
                        frame = cv2.add(frame, glow_overlay)

                # Vignette / warm border
                cv2.rectangle(frame, (0, 0), (WIDTH - 1, HEIGHT - 1), (15, 60, 110), 12)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                draw = ImageDraw.Draw(pil_img)

                # Title text while closed (t < 0.8s): "KHIRKI"
                if t < 0.8:
                    alpha_close = min(1.0, t / 0.3)
                    banner_w, banner_h = 560, 120
                    bx = (WIDTH - banner_w) // 2
                    by = (HEIGHT - banner_h) // 2
                    card_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                    cdraw = ImageDraw.Draw(card_overlay)
                    cdraw.rounded_rectangle([bx, by, bx + banner_w, by + banner_h], radius=20,
                                            fill=(10, 8, 6, int(210 * alpha_close)),
                                            outline=(230, 180, 50, int(240 * alpha_close)), width=3)
                    pil_img = Image.alpha_composite(pil_img.convert('RGBA'), card_overlay).convert('RGB')
                    draw = ImageDraw.Draw(pil_img)

                    t_khirki = "KHIRKI"
                    bbox = draw.textbbox((0, 0), t_khirki, font=font_hero_logo)
                    kw = bbox[2] - bbox[0]
                    draw.text(((WIDTH - kw) // 2, by + 12), t_khirki, font=font_hero_logo, fill=(255, 215, 0))
                    
                    t_sub = "HERITAGE AMRITSARI TASTE"
                    bbox_s = draw.textbbox((0, 0), t_sub, font=font_sub_small)
                    draw.text(((WIDTH - (bbox_s[2] - bbox_s[0])) // 2, by + 82), t_sub, font=font_sub_small, fill=(240, 230, 210))

                # Welcome text once opened (t >= 1.2s): "Welcome to KHIRKI WALA"
                elif t >= 1.2:
                    text_alpha = min(1.0, (t - 1.2) / 0.6)
                    if t > 2.7:
                        text_alpha = max(0.0, (3.2 - t) / 0.5)

                    banner_w, banner_h = 820, 160
                    bx = (WIDTH - banner_w) // 2
                    by = HEIGHT // 2 - 80
                    card_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                    cdraw = ImageDraw.Draw(card_overlay)
                    cdraw.rounded_rectangle([bx, by, bx + banner_w, by + banner_h], radius=24,
                                            fill=(15, 10, 8, int(225 * text_alpha)),
                                            outline=(245, 195, 55, int(250 * text_alpha)), width=3)
                    pil_img = Image.alpha_composite(pil_img.convert('RGBA'), card_overlay).convert('RGB')
                    draw = ImageDraw.Draw(pil_img)

                    t_welcome = "✨ Welcome to KHIRKI WALA ✨"
                    bbox_w = draw.textbbox((0, 0), t_welcome, font=font_hero_welcome)
                    draw.text(((WIDTH - (bbox_w[2] - bbox_w[0])) // 2, by + 25), t_welcome, font=font_hero_welcome, fill=(255, 215, 0))

                    t_tag = "Piping Hot Chole Bhature • Thick Kulhad Lassi • Pure Veg"
                    bbox_t = draw.textbbox((0, 0), t_tag, font=font_sub)
                    draw.text(((WIDTH - (bbox_t[2] - bbox_t[0])) // 2, by + 98), t_tag, font=font_sub, fill=(255, 245, 230))

                frame = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

            # =========================================================
            # STAGE 2: STEAMING CHOLE BHATURE & BREAKING BHATURA (3.2s - 6.0s)
            # =========================================================
            elif t < 6.0:
                rel_t = t - 3.2
                zoom = 1.0 + rel_t * 0.035
                M = cv2.getRotationMatrix2D((int(WIDTH * 0.46), int(HEIGHT * 0.58)), 0, zoom)
                scene_frame = cv2.warpAffine(img_man, M, (WIDTH, HEIGHT))

                if rel_t < 0.6:
                    alpha = rel_t / 0.6
                    scene_frame = cv2.addWeighted(scene_frame, alpha, img_window, 1.0 - alpha, 0)

                frame = draw_steam(scene_frame, steam_streams_man, t, intensity=1.15)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                badge_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                b_draw = ImageDraw.Draw(badge_overlay)

                # Floating Glass Badge: Hot from Kadhai
                b_draw.rounded_rectangle([50, 40, 480, 92], radius=26,
                                         fill=(180, 25, 25, 230), outline=(255, 215, 0, 240), width=2)
                b_draw.text((70, 52), "🔥 Kadhai Se Nikle Garam Bhature", font=font_badge, fill=(255, 255, 255))

                # Bottom Story Subtitle
                cap_w, cap_h = 760, 56
                cap_x = (WIDTH - cap_w) // 2
                cap_y = HEIGHT - 85
                b_draw.rounded_rectangle([cap_x, cap_y, cap_x + cap_w, cap_y + cap_h], radius=28,
                                         fill=(12, 10, 8, 225), outline=(240, 80, 80, 240), width=2)
                cap_text = "Kurkure Fule Bhature Ki Sugandh & Asli Amritsari Pindi Chole"
                c_bbox = b_draw.textbbox((0, 0), cap_text, font=font_sub)
                b_draw.text(((WIDTH - (c_bbox[2] - c_bbox[0])) // 2, cap_y + 14), cap_text, font=font_sub, fill=(255, 240, 220))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), badge_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            # =========================================================
            # STAGE 3: CLOSE-UP DIPPING BITE INTO CHOLE (6.0s - 8.6s)
            # =========================================================
            elif t < 8.6:
                rel_t = t - 6.0
                zoom = 1.0 + rel_t * 0.03
                M = cv2.getRotationMatrix2D((int(WIDTH * 0.52), int(HEIGHT * 0.52)), 0, zoom)
                scene_frame = cv2.warpAffine(img_closeup, M, (WIDTH, HEIGHT))

                if rel_t < 0.6:
                    alpha = rel_t / 0.6
                    scene_frame = cv2.addWeighted(scene_frame, alpha, img_man, 1.0 - alpha, 0)

                frame = draw_steam(scene_frame, steam_streams_closeup, t, intensity=1.2)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                badge_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                b_draw = ImageDraw.Draw(badge_overlay)

                # Top Badge
                b_draw.rounded_rectangle([(WIDTH - 500) // 2, 40, (WIDTH + 500) // 2, 92], radius=26,
                                         fill=(180, 25, 25, 230), outline=(255, 215, 0, 240), width=2)
                b_draw.text(((WIDTH - 440) // 2, 52), "🌶️ Slow-Cooked Spices • Har Bite Mein Swad", font=font_badge, fill=(255, 255, 255))

                # Bottom Story Subtitle
                cap_w, cap_h = 680, 56
                cap_x = (WIDTH - cap_w) // 2
                cap_y = HEIGHT - 85
                b_draw.rounded_rectangle([cap_x, cap_y, cap_x + cap_w, cap_y + cap_h], radius=28,
                                         fill=(12, 10, 8, 225), outline=(255, 215, 0, 240), width=2)
                cap_text = "Garam Bhature Ka Pehla Niwala Chole Ke Sath... 😋"
                c_bbox = b_draw.textbbox((0, 0), cap_text, font=font_sub)
                b_draw.text(((WIDTH - (c_bbox[2] - c_bbox[0])) // 2, cap_y + 14), cap_text, font=font_sub, fill=(255, 230, 80))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), badge_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            # =========================================================
            # STAGE 4: THE ECSTATIC "WAH! SWAD JO DIL JEET LE" MOMENT (8.6s - 11.5s)
            # =========================================================
            else:
                rel_t = t - 8.6
                zoom = 1.0 + rel_t * 0.025
                M = cv2.getRotationMatrix2D((half_w, int(HEIGHT * 0.45)), 0, zoom)
                scene_frame = cv2.warpAffine(img_wah, M, (WIDTH, HEIGHT))

                if rel_t < 0.6:
                    alpha = rel_t / 0.6
                    scene_frame = cv2.addWeighted(scene_frame, alpha, img_closeup, 1.0 - alpha, 0)

                frame = draw_steam(scene_frame, steam_streams_wah, t, intensity=0.9)

                pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                badge_overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
                b_draw = ImageDraw.Draw(badge_overlay)

                # "WAH! Asli Swad" Master Golden Banner
                banner_w, banner_h = 740, 140
                bx = (WIDTH - banner_w) // 2
                by = HEIGHT - 170
                b_draw.rounded_rectangle([bx, by, bx + banner_w, by + banner_h], radius=26,
                                         fill=(12, 10, 8, 235), outline=(255, 215, 0, 250), width=3)

                t_wah = '😋 "WAH! ASLI DILLI WALA SWAD!"'
                w_bbox = b_draw.textbbox((0, 0), t_wah, font=font_wah)
                b_draw.text(((WIDTH - (w_bbox[2] - w_bbox[0])) // 2, by + 18), t_wah, font=font_wah, fill=(255, 215, 0))

                t_sub_wah = "Visit Khirki Wala Today • Authentic Flavors That Touch Your Soul"
                s_bbox = b_draw.textbbox((0, 0), t_sub_wah, font=font_sub)
                b_draw.text(((WIDTH - (s_bbox[2] - s_bbox[0])) // 2, by + 88), t_sub_wah, font=font_sub, fill=(255, 245, 230))

                pil_combined = Image.alpha_composite(pil_img.convert('RGBA'), badge_overlay).convert('RGB')
                frame = cv2.cvtColor(np.array(pil_combined), cv2.COLOR_RGB2BGR)

            proc.stdin.write(frame.tobytes())

            if f % 45 == 0:
                print(f"Rendered frame {f}/{TOTAL_FRAMES} ({f/TOTAL_FRAMES*100:.1f}%)")

        proc.stdin.close()
        stderr_output = proc.stderr.read().decode('utf-8', errors='ignore')
        proc.wait()

        if proc.returncode != 0:
            print("FFmpeg error:", stderr_output)
            raise RuntimeError(f"FFmpeg exited with error code {proc.returncode}")

        print(f"SUCCESS! Corporate Intro Video created: {output_mp4} ({os.path.getsize(output_mp4):,} bytes)")

    except Exception as e:
        if proc.poll() is None:
            proc.kill()
        raise e

if __name__ == '__main__':
    create_corporate_intro()
