const imageModules = import.meta.glob(
  "../../assets/images/decor-rental/*",
  {
    eager: true,
    import: "default",
  }
);

const supportedFormats = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

const imageMap = Object.entries(imageModules)
  .filter(([path]) => supportedFormats.test(path))
  .reduce((map, [path, image]) => {
    const filename = path.split("/").pop();
    map[filename] = image;
    return map;
  }, {});

export const getDecorRentalImage = (filename) => {
  if (!filename) return "";

  return imageMap[filename] || "";
};