package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import System

internal class GalleryContext {
    internal var Density Density
    internal var ThemeId GalleryThemeId
    internal var RightToLeft bool
    internal let PushToast(string, string?, Tone) -> void
    internal let OpenPalette() -> void

    internal init(
        density Density,
        themeId GalleryThemeId,
        rightToLeft bool,
        pushToast(string, string?, Tone) -> void,
        openPalette() -> void
    ) {
        Density = density
        ThemeId = themeId
        RightToLeft = rightToLeft
        PushToast = pushToast
        OpenPalette = openPalette
    }

    internal func Section(title string, subtitle string, content Blob) Blob -> Card{
        Title: title,
        Subtitle: subtitle,
        Content: content,
    }
}
