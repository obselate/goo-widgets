package Goo.Widgets.Gallery

import Goo
import System

internal enum GalleryThemeId {
    Obsidian;
    Daylight;
    HighContrast;
    Unthemed
}

internal shared class GalleryThemes {
    internal func Build(id GalleryThemeId, rtl bool, fonts[]FontSource) Theme? {
        if id == GalleryThemeId.Unthemed {
            if !rtl {
                return nil
            }
            let minimal = Theme{Direction: Direction.RightToLeft, FontFamily: "Vend Sans", Fonts: fonts,}
            return minimal
        }

        let dark = id != GalleryThemeId.Daylight
        let highContrast = id == GalleryThemeId.HighContrast

        let canvas = highContrast
        ? Color.Hex(0x000000)
        : (dark ? Color.Hex(0x0B0D12) : Color.Hex(0xF4F5F7))
        let panel = highContrast
        ? Color.Hex(0x0D0F14)
        : (dark ? Color.Hex(0x141821) : Color.Hex(0xFFFFFF))
        let raised = highContrast
        ? Color.Hex(0x141720)
        : (dark ? Color.Hex(0x1B202C) : Color.Hex(0xFFFFFF))
        let overlay = highContrast
        ? Color.Hex(0x10131A)
        : (dark ? Color.Hex(0x1E2330) : Color.Hex(0xFFFFFF))
        let field = highContrast
        ? Color.Hex(0x000000)
        : (dark ? Color.Hex(0x090B10) : Color.Hex(0xFFFFFF))
        let sunken = highContrast
        ? Color.Hex(0x161A22)
        : (dark ? Color.Hex(0x1A1F2A) : Color.Hex(0xEAECEF))
        let hover = highContrast
        ? Color.Hex(0x262C3B)
        : (dark ? Color.Hex(0x252B3A) : Color.Hex(0xE8EBF0))
        let pressed = highContrast
        ? Color.Hex(0x323A4E)
        : (dark ? Color.Hex(0x202532) : Color.Hex(0xDCE1E8))
        let active = highContrast
        ? Color.Hex(0x133366)
        : (dark ? Color.Hex(0x192B4D) : Color.Hex(0xE1ECFF))
        let border = highContrast
        ? Color.Hex(0x94A3B8)
        : (dark ? Color.Hex(0x2F3748) : Color.Hex(0xD0D5DD))
        let inputBorder = highContrast
        ? Color.Hex(0xCBD5E1)
        : (dark ? Color.Hex(0x4B5568) : Color.Hex(0x98A2B3))
        let text = highContrast
        ? Color.Hex(0xFFFFFF)
        : (dark ? Color.Hex(0xF3F5F9) : Color.Hex(0x101828))
        let muted = highContrast
        ? Color.Hex(0xD6DFEB)
        : (dark ? Color.Hex(0x9BA4B5) : Color.Hex(0x475467))
        let disabled = highContrast
        ? Color.Hex(0x7E8899)
        : (dark ? Color.Hex(0x5E6676) : Color.Hex(0x98A2B3))
        let accent = highContrast
        ? Color.Hex(0x5CA8FF)
        : (dark ? Color.Hex(0x4C8DFF) : Color.Hex(0x2563EB))
        let onAccent = highContrast ? Color.Hex(0x000000) : Color.Hex(0xFFFFFF)
        let accentHover = highContrast
        ? Color.Hex(0x7CBDFF)
        : (dark ? Color.Hex(0x619BFF) : Color.Hex(0x1D4ED8))
        let accentPressed = highContrast
        ? Color.Hex(0x3E91F5)
        : (dark ? Color.Hex(0x3B7CEB) : Color.Hex(0x1E40AF))
        let focus = highContrast
        ? Color.Hex(0xFFE066)
        : (dark ? Color.Hex(0x88B4FF) : Color.Hex(0x2563EB))
        let info = dark ? Color.Hex(0x7CB4FF) : Color.Hex(0x1D4ED8)
        let infoFill = dark ? Color.Hex(0x13223D) : Color.Hex(0xE8F0FE)
        let success = dark ? Color.Hex(0x6EE7A8) : Color.Hex(0x157347)
        let successFill = dark ? Color.Hex(0x0E2A1E) : Color.Hex(0xE6F6EC)
        let warning = dark ? Color.Hex(0xFBBF24) : Color.Hex(0xB45309)
        let warningFill = dark ? Color.Hex(0x2E220C) : Color.Hex(0xFEF3C7)
        let danger = dark ? Color.Hex(0xF87171) : Color.Hex(0xDC2626)
        let dangerFill = dark ? Color.Hex(0x331519) : Color.Hex(0xFEE2E2)
        let dangerQuiet = dark ? Color.Hex(0x291316) : Color.Hex(0xFEF2F2)
        let scrim = Color.Rgba(0, 0, 0, dark ? 150 : 105)

        let theme = Theme{
            BackgroundColor: canvas,
            Color: text,
            FontFamily: "Vend Sans",
            Direction: rtl ? Direction.RightToLeft : Direction.LeftToRight,
            FrameTheme: dark ? SystemTheme.Dark : SystemTheme.Light,
            Fonts: fonts,
            Portal: Style{Scrim: scrim},
        }
        let _ = theme
            .SetColor("panel", panel)
            .SetColor("raised", raised)
            .SetColor("overlay", overlay)
            .SetColor("field", field)
            .SetColor("sunken", sunken)
            .SetColor("hover", hover)
            .SetColor("pressed", pressed)
            .SetColor("active", active)
            .SetColor("border", border)
            .SetColor("input-border", inputBorder)
            .SetColor("text", text)
            .SetColor("muted-text", muted)
            .SetColor("disabled-text", disabled)
            .SetColor("accent", accent)
            .SetColor("on-accent", onAccent)
            .SetColor("accent-hover", accentHover)
            .SetColor("accent-pressed", accentPressed)
            .SetColor("focus", focus)
            .SetColor("info", info)
            .SetColor("info-fill", infoFill)
            .SetColor("success", success)
            .SetColor("success-fill", successFill)
            .SetColor("warning", warning)
            .SetColor("warning-fill", warningFill)
            .SetColor("danger", danger)
            .SetColor("danger-fill", dangerFill)
            .SetColor("danger-quiet", dangerQuiet)
            .SetMetric("border-width", highContrast ? 2.0 : 1.0)
            .SetMetric("focus-ring-width", highContrast ? 3.0 : 2.0)
            .SetClass("card", Style{BackgroundColor: panel, BorderColor: border, BorderRadius: 10.0})
            .SetClass("panel", Style{BackgroundColor: panel, BorderColor: border})
            .SetClass("well", Style{BackgroundColor: sunken, BorderColor: border})
            .SetClass("overlay", Style{BackgroundColor: overlay, BorderColor: border, BorderRadius: 10.0})
            .SetClass(
            "primary",
            Style{
                BackgroundColor: accent,
                Color: onAccent,
                BorderColor: accent,
                HoverStyle: Style{BackgroundColor: accentHover, BorderColor: accentHover},
                ActiveStyle: Style{BackgroundColor: accentPressed, BorderColor: accentPressed},
            }
        )
            .SetClass("danger", Style{BackgroundColor: danger, Color: Color.Hex(0xFFFFFF), BorderColor: danger,})
            .SetClass("selected", Style{BackgroundColor: active, Color: text})
        return theme
    }

    internal func Label(id GalleryThemeId) string -> switch id {
        case GalleryThemeId.Obsidian: "Obsidian"
        case GalleryThemeId.Daylight: "Daylight"
        case GalleryThemeId.HighContrast: "Contrast"
        default: "Fallback (nil)"
    }
}
