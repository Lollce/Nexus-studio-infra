import pygame
import sys
import random
import math

# --- Constantes ---
WIDTH, HEIGHT = 900, 600
FPS = 60

BLACK  = (10, 10, 15)
WHITE  = (240, 240, 240)
CYAN   = (0, 220, 255)
PINK   = (255, 60, 160)
GRAY   = (60, 60, 80)
YELLOW = (255, 220, 0)

PADDLE_W, PADDLE_H = 14, 90
BALL_SIZE = 14
PADDLE_SPEED = 7
BALL_SPEED_INIT = 6
BALL_SPEED_MAX  = 16
WINNING_SCORE   = 7

# --- Init ---
pygame.init()
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("PONG")
clock = pygame.time.Clock()

font_big   = pygame.font.SysFont("consolas", 72, bold=True)
font_mid   = pygame.font.SysFont("consolas", 36, bold=True)
font_small = pygame.font.SysFont("consolas", 22)

# --- Classes ---
class Paddle:
    def __init__(self, x, color):
        self.rect  = pygame.Rect(x, HEIGHT // 2 - PADDLE_H // 2, PADDLE_W, PADDLE_H)
        self.color = color
        self.speed = PADDLE_SPEED
        self.score = 0
        self.trail = []

    def move(self, up, down):
        if up:
            self.rect.y -= self.speed
        if down:
            self.rect.y += self.speed
        self.rect.clamp_ip(pygame.Rect(0, 0, WIDTH, HEIGHT))

    def ai_move(self, ball):
        """IA simple avec légère imprécision."""
        center = self.rect.centery
        target = ball.rect.centery + random.randint(-10, 10)
        if center < target - 4:
            self.rect.y += self.speed - 1
        elif center > target + 4:
            self.rect.y -= self.speed - 1
        self.rect.clamp_ip(pygame.Rect(0, 0, WIDTH, HEIGHT))

    def draw(self, surf):
        # Glow
        for i in range(4, 0, -1):
            glow = pygame.Surface((PADDLE_W + i*4, PADDLE_H + i*4), pygame.SRCALPHA)
            alpha = 30 - i * 6
            r, g, b = self.color
            glow.fill((r, g, b, alpha))
            surf.blit(glow, (self.rect.x - i*2, self.rect.y - i*2))
        pygame.draw.rect(surf, self.color, self.rect, border_radius=6)


class Ball:
    def __init__(self):
        self.reset()
        self.trail = []

    def reset(self):
        self.rect = pygame.Rect(WIDTH // 2 - BALL_SIZE // 2,
                                HEIGHT // 2 - BALL_SIZE // 2,
                                BALL_SIZE, BALL_SIZE)
        angle = random.uniform(-math.pi/4, math.pi/4)
        if random.random() > 0.5:
            angle += math.pi
        self.vx = math.cos(angle) * BALL_SPEED_INIT
        self.vy = math.sin(angle) * BALL_SPEED_INIT
        self.trail = []
        self.speed = BALL_SPEED_INIT

    def update(self, p1, p2):
        self.trail.append(self.rect.center)
        if len(self.trail) > 12:
            self.trail.pop(0)

        self.rect.x += int(self.vx)
        self.rect.y += int(self.vy)

        # Rebond haut/bas
        if self.rect.top <= 0:
            self.rect.top = 0
            self.vy *= -1
        if self.rect.bottom >= HEIGHT:
            self.rect.bottom = HEIGHT
            self.vy *= -1

        # Collision raquettes
        for paddle in (p1, p2):
            if self.rect.colliderect(paddle.rect):
                # Position relative sur la raquette (-1 à 1)
                rel = (self.rect.centery - paddle.rect.centery) / (PADDLE_H / 2)
                rel = max(-1.0, min(1.0, rel))
                angle = rel * math.pi / 3   # max 60°
                direction = 1 if paddle is p1 else -1
                self.speed = min(self.speed + 0.5, BALL_SPEED_MAX)
                self.vx = direction * math.cos(angle) * self.speed
                self.vy = math.sin(angle) * self.speed
                # Empêche superposition
                if paddle is p1:
                    self.rect.left = paddle.rect.right + 1
                else:
                    self.rect.right = paddle.rect.left - 1
                break

        # Sortie terrain → point
        if self.rect.left <= 0:
            return "right"
        if self.rect.right >= WIDTH:
            return "left"
        return None

    def draw(self, surf):
        # Traînée
        for i, pos in enumerate(self.trail):
            alpha = int(200 * (i / len(self.trail))) if self.trail else 0
            size  = max(2, int(BALL_SIZE * 0.5 * (i / len(self.trail))))
            s = pygame.Surface((size*2, size*2), pygame.SRCALPHA)
            pygame.draw.circle(s, (255, 255, 255, alpha), (size, size), size)
            surf.blit(s, (pos[0] - size, pos[1] - size))
        # Balle
        pygame.draw.rect(surf, WHITE, self.rect, border_radius=3)


# --- Fonctions d'affichage ---
def draw_court(surf):
    surf.fill(BLACK)
    # Ligne centrale pointillée
    for y in range(0, HEIGHT, 24):
        pygame.draw.rect(surf, GRAY, (WIDTH//2 - 2, y, 4, 14), border_radius=2)

def draw_scores(surf, p1, p2, mode):
    # Joueur gauche
    label = font_small.render("J1" if mode == "2P" else "J1", True, CYAN)
    surf.blit(label, (WIDTH//4 - label.get_width()//2, 18))
    score1 = font_big.render(str(p1.score), True, CYAN)
    surf.blit(score1, (WIDTH//4 - score1.get_width()//2, 40))

    # Joueur droit
    rlabel = "J2" if mode == "2P" else "IA"
    label2 = font_small.render(rlabel, True, PINK)
    surf.blit(label2, (3*WIDTH//4 - label2.get_width()//2, 18))
    score2 = font_big.render(str(p2.score), True, PINK)
    surf.blit(score2, (3*WIDTH//4 - score2.get_width()//2, 40))

BTN_1P = pygame.Rect(WIDTH//2 - 220, 290, 440, 70)
BTN_2P = pygame.Rect(WIDTH//2 - 220, 380, 440, 70)

def draw_menu(surf, hovered=None):
    surf.fill(BLACK)
    title = font_big.render("PONG", True, WHITE)
    surf.blit(title, (WIDTH//2 - title.get_width()//2, 100))

    sub = font_mid.render("Choisir un mode :", True, GRAY)
    surf.blit(sub, (WIDTH//2 - sub.get_width()//2, 220))

    # Bouton 1 Joueur
    col1 = (0, 180, 210) if hovered == "1P" else (0, 100, 130)
    pygame.draw.rect(surf, col1, BTN_1P, border_radius=12)
    pygame.draw.rect(surf, CYAN, BTN_1P, 2, border_radius=12)
    t1 = font_mid.render("1 Joueur  vs  IA", True, WHITE)
    surf.blit(t1, (BTN_1P.centerx - t1.get_width()//2, BTN_1P.centery - t1.get_height()//2))

    # Bouton 2 Joueurs
    col2 = (200, 40, 130) if hovered == "2P" else (110, 20, 70)
    pygame.draw.rect(surf, col2, BTN_2P, border_radius=12)
    pygame.draw.rect(surf, PINK, BTN_2P, 2, border_radius=12)
    t2 = font_mid.render("2 Joueurs", True, WHITE)
    surf.blit(t2, (BTN_2P.centerx - t2.get_width()//2, BTN_2P.centery - t2.get_height()//2))

    tip = font_small.render("Clic ou touches  1 / 2  —  ESC pour quitter", True, GRAY)
    surf.blit(tip, (WIDTH//2 - tip.get_width()//2, 480))

def draw_winner(surf, winner_text, color):
    overlay = pygame.Surface((WIDTH, HEIGHT), pygame.SRCALPHA)
    overlay.fill((0, 0, 0, 160))
    surf.blit(overlay, (0, 0))

    win = font_big.render(winner_text, True, color)
    surf.blit(win, (WIDTH//2 - win.get_width()//2, HEIGHT//2 - 60))

    restart = font_small.render("ENTRÉE → rejouer    ESC → menu", True, WHITE)
    surf.blit(restart, (WIDTH//2 - restart.get_width()//2, HEIGHT//2 + 60))

def draw_controls(surf, mode):
    c1 = font_small.render("Z/S : J1", True, CYAN)
    surf.blit(c1, (18, HEIGHT - 30))
    if mode == "2P":
        c2 = font_small.render("↑/↓ : J2", True, PINK)
        surf.blit(c2, (WIDTH - c2.get_width() - 18, HEIGHT - 30))


# --- Boucle principale ---
def start_game(selected_mode):
    """Crée et retourne p1, p2, ball pour le mode choisi."""
    p1   = Paddle(30, CYAN)
    p2   = Paddle(WIDTH - 30 - PADDLE_W, PINK)
    ball = Ball()
    return selected_mode, p1, p2, ball

def main():
    state = "menu"
    mode  = "1P"
    p1 = p2 = ball = None
    winner_text = ""
    winner_color = WHITE
    hovered = None   # bouton survolé dans le menu

    while True:
        mouse_pos = pygame.mouse.get_pos()

        # Détection hover menu
        if state == "menu":
            if BTN_1P.collidepoint(mouse_pos):
                hovered = "1P"
            elif BTN_2P.collidepoint(mouse_pos):
                hovered = "2P"
            else:
                hovered = None

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            # ── Clavier ──────────────────────────────────────────────────────
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    if state in ("playing", "winner"):
                        state = "menu"
                    else:
                        pygame.quit()
                        sys.exit()

                if state == "menu":
                    # Touches 1 (ligne, pavé num, ou F1 comme fallback)
                    if event.key in (pygame.K_1, pygame.K_KP1):
                        mode, p1, p2, ball = start_game("1P")
                        state = "playing"
                    # Touches 2
                    elif event.key in (pygame.K_2, pygame.K_KP2):
                        mode, p1, p2, ball = start_game("2P")
                        state = "playing"

                if state == "winner" and event.key in (pygame.K_RETURN, pygame.K_KP_ENTER, pygame.K_SPACE):
                    mode, p1, p2, ball = start_game(mode)
                    state = "playing"

            # ── Souris ───────────────────────────────────────────────────────
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                if state == "menu":
                    if BTN_1P.collidepoint(event.pos):
                        mode, p1, p2, ball = start_game("1P")
                        state = "playing"
                    elif BTN_2P.collidepoint(event.pos):
                        mode, p1, p2, ball = start_game("2P")
                        state = "playing"
                elif state == "winner":
                    mode, p1, p2, ball = start_game(mode)
                    state = "playing"

        # --- Menu ---
        if state == "menu":
            draw_menu(screen, hovered)

        # --- Jeu ---
        elif state == "playing":
            keys = pygame.key.get_pressed()
            p1.move(keys[pygame.K_z] or keys[pygame.K_w], keys[pygame.K_s])
            if mode == "2P":
                p2.move(keys[pygame.K_UP], keys[pygame.K_DOWN])
            else:
                p2.ai_move(ball)

            result = ball.update(p1, p2)
            if result == "right":
                p2.score += 1
                ball.reset()
            elif result == "left":
                p1.score += 1
                ball.reset()

            if p1.score >= WINNING_SCORE:
                winner_text  = "JOUEUR 1 GAGNE !"
                winner_color = CYAN
                state = "winner"
            elif p2.score >= WINNING_SCORE:
                winner_text  = ("IA GAGNE !" if mode == "1P" else "JOUEUR 2 GAGNE !")
                winner_color = PINK
                state = "winner"

            draw_court(screen)
            draw_scores(screen, p1, p2, mode)
            draw_controls(screen, mode)
            p1.draw(screen)
            p2.draw(screen)
            ball.draw(screen)

        # --- Victoire ---
        elif state == "winner":
            draw_court(screen)
            draw_scores(screen, p1, p2, mode)
            p1.draw(screen)
            p2.draw(screen)
            ball.draw(screen)
            draw_winner(screen, winner_text, winner_color)

        pygame.display.flip()
        clock.tick(FPS)

if __name__ == "__main__":
    main()
