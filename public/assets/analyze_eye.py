from PIL import Image

def analyze_eye(path):
    img = Image.open(path)
    
    print("Left eye detail grid (hex colors, X: 310-345, Y: 190-212):")
    # Columns from 310 to 345, rows from 190 to 212
    for y in range(190, 213):
        row = []
        for x in range(310, 346):
            r, g, b, a = img.getpixel((x, y))
            # Just show a simplified representation or hex color
            row.append(f"{r:02x}{g:02x}{b:02x}")
        print(f"Y={y}: " + " ".join(row))

if __name__ == "__main__":
    analyze_eye("roommate.png")
