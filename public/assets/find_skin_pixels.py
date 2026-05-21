from PIL import Image

def find_skin_pixels(path):
    img = Image.open(path)
    width, height = img.size
    
    print("Scanning for skin-colored pixels...")
    # Find bounding box of skin pixels
    skin_pixels = []
    for y in range(height):
        for x in range(width):
            r, g, b, a = img.getpixel((x, y))
            # Peach skin tone check
            if r > 180 and g > 120 and b > 100 and a > 0:
                # Exclude hands if any (hands would be lower down, let's keep only head region y < 350)
                if y < 350:
                    skin_pixels.append((x, y, r, g, b))
                    
    if not skin_pixels:
        print("No skin pixels found in the head region!")
        return
        
    min_x = min(p[0] for p in skin_pixels)
    max_x = max(p[0] for p in skin_pixels)
    min_y = min(p[1] for p in skin_pixels)
    max_y = max(p[1] for p in skin_pixels)
    
    print(f"Skin region bounding box: X=[{min_x}, {max_x}], Y=[{min_y}, {max_y}]")
    print(f"Skin region center: X={(min_x+max_x)/2:.1f} ({((min_x+max_x)/2)/width*100:.2f}%), Y={(min_y+max_y)/2:.1f} ({((min_y+max_y)/2)/height*100:.2f}%)")
    
    # Print the skin pixels coordinates around the center to see the shape
    # Let's count skin pixels per row
    print("\nSkin pixels count per row in Y:")
    for y in range(min_y, max_y + 1, 5):
        row_skin = [p for p in skin_pixels if p[1] == y]
        if row_skin:
            xs = [p[0] for p in row_skin]
            print(f"Y={y:03d}: count={len(row_skin):03d}, X=[{min(xs)}, {max(xs)}]")

if __name__ == "__main__":
    find_skin_pixels("roommate.png")
