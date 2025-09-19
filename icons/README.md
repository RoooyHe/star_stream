# Star Stream 图标文件

此文件夹包含扩展使用的SVG图标：

- `icon.svg` - 可缩放的矢量图形图标

SVG图标的优势：
1. 在任何尺寸下都保持清晰（不会像位图那样在放大时变得模糊）
2. 文件大小通常比PNG小
3. 可以使用CSS进行样式修改
4. 一个文件可以用于多种尺寸

Chrome扩展支持在manifest.json中使用相同的SVG文件作为不同尺寸的图标，这就是为什么我们只需要一个icon.svg文件。

如果您想修改图标，可以使用任何支持SVG的图像编辑工具（如Inkscape、Adobe Illustrator）或直接编辑SVG文件的XML代码。
