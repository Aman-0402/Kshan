# Turns the rendered frames (frames/t<n>.jpg) into a still and a 5 x 5 turn sheet for each product.
from PIL import Image

# (cell width, cell height, file suffix, quality)
SIZES = [(480, 256, "-turn", 74)]
for i, name in enumerate(["wedding", "portrait", "family", "product", "events", "newborn"]):
    for W, H, suffix, quality in SIZES:
        sheet = Image.new("RGB", (W * 5, H * 5))
        for f in range(25):
            sheet.paste(Image.open(f"frames/t{i * 100 + f}.jpg").resize((W, H), Image.LANCZOS), ((f % 5) * W, (f // 5) * H))
        sheet.save(f"../public/shoots3d/{name}{suffix}.webp", quality=quality, method=6)
    Image.open(f"frames/t{i * 100 + 12}.jpg").resize((800, 427), Image.LANCZOS).save(f"../public/shoots3d/{name}.webp", quality=82, method=6)
