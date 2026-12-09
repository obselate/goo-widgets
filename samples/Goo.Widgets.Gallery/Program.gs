package Goo.Widgets.Gallery

import Goo
import System
import System.IO

func Main() {
    Application.Configure("Goo Widgets Gallery", "0.24.0", "com.obselate.goo-widgets.gallery")

    let fontPath = Path.Combine(AppContext.BaseDirectory, "Fonts", "VendSans.ttf")
    using let regular = FontSource.FromPath(
        "Vend Sans",
        fontPath,
        400,
        variations: []FontVariation{FontVariation("wght", 400.0F)}
    )
    using let medium = FontSource.FromPath(
        "Vend Sans",
        fontPath,
        500,
        variations: []FontVariation{FontVariation("wght", 500.0F)}
    )
    using let semibold = FontSource.FromPath(
        "Vend Sans",
        fontPath,
        600,
        variations: []FontVariation{FontVariation("wght", 600.0F)}
    )
    regular.Register()
    medium.Register()
    semibold.Register()
    let fonts = []FontSource{regular, medium, semibold}

    let iconPath = Path.Combine(AppContext.BaseDirectory, "Assets", "GooMark.png")
    using let icon = File.Exists(iconPath) ? ImageSource.Load(iconPath) : nil

    let initialTheme = GalleryThemes.Build(GalleryThemeId.Obsidian, false, fonts)
    let app = GalleryApp(fonts)
    let window = Window{
        Title: "Goo Widgets 0.33.0 Gallery",
        Size: LayoutSize(1360.0, 860.0),
        MinSize: LayoutSize(900.0, 600.0),
        Theme: initialTheme,
        Icon: icon,
        Root: app,
    }
    Application.Run(window)
}
