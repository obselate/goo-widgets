package Goo.Widgets

import Goo
import System
import System.Globalization
import System.Runtime.CompilerServices

internal enum InteractionFamily { Button; Row; Field; Toggle; Tab; }

/// Selects absolute control metrics for a subtree.
public enum Density {
    /// Uses standard control spacing and target sizes.
    Standard;
    /// Uses reduced spacing and target sizes.
    Compact;
    /// Uses increased spacing and target sizes.
    Comfortable;
    /// Uses larger touch-oriented spacing and target sizes.
    Touch
}

internal enum SelectionStyle {
    Tint;
    Indicator;
    Filled
}

internal enum ControlStyle {
    Standard;
    Fluent
}

internal sealed class WidgetPreferencesBridge {
    private let window Window
    internal var Epoch int32

    internal init(owner Window) {
        window = owner
        owner.PreferencesChanged += OnPreferencesChanged
    }

    private func OnPreferencesChanged(preferences PlatformPreferences) {
        Epoch++
        WidgetTheme.Key.Set(window, Epoch)
    }
}

internal data partial struct WidgetTheme {
    var CanvasColor Color
    var PanelColor Color
    var RaisedColor Color
    var OverlayColor Color
    var FieldColor Color
    var HoverColor Color
    var PressedColor Color
    var HoverTextColor Color
    var BorderColor Color
    var InputBorderColor Color
    var TextColor Color
    var MutedTextColor Color
    var PlaceholderColor Color
    var FaintTextColor Color
    var AccentColor Color
    var OnAccentColor Color
    var AccentHoverColor Color
    var AccentPressedColor Color
    var InfoColor Color
    var SuccessColor Color
    var WarningColor Color
    var DangerColor Color
    var DangerFillColor Color
    var DangerHoverColor Color
    var SunkenColor Color
    var ActiveColor Color
    var StrongBorderColor Color
    var SubtleTextColor Color
    var DisabledTextColor Color
    var DisabledOpacity float64 = 0.5
    var LinkColor Color
    var FocusColor Color
    var FocusRingWidth float64 = 2.0
    var FocusRingOffset float64 = 2.0
    var InfoFillColor Color
    var SuccessFillColor Color
    var WarningFillColor Color
    var DangerQuietColor Color
    var RadiusSm float64?
    var RadiusMd float64?
    var RadiusLg float64?
    var RadiusXl float64?
    var ElevationSm BoxShadow
    var ElevationMd BoxShadow
    var ElevationLg BoxShadow
    var PanelShadows []BoxShadow
    var OverlayShadows []BoxShadow
    var ControlShadows []BoxShadow
    var FieldShadows []BoxShadow
    var DisplayFontSize float64 = 40.0
    var H1FontSize float64 = 32.0
    var H2FontSize float64 = 28.0
    var H3FontSize float64 = 24.0
    var H4FontSize float64 = 20.0
    var H5FontSize float64 = 18.0
    var H6FontSize float64 = 16.0
    var SubtitleFontSize float64 = 16.0
    var OverlineFontSize float64 = 10.0
    var CodeFontSize float64 = 14.0
    var MotionFastMs float64 = 120.0
    var MotionNormalMs float64 = 200.0
    var MotionSlowMs float64 = 320.0
    var SpinnerPeriodMs float64 = 1000.0
    var SeriesPalette []Color
    var ColorBlindPalette []Color
    var Syntax SyntaxPalette
    internal var HighContrast bool
    internal var NativeLook bool
    var TextScaleFactor float64 = 1.0
    var PlatformTextScaleFactor float64 = 1.0
    var FontFamily string
    var HeadingFontFamily string
    var MonoFontFamily string
    var FontSize float64
    var FontWeight int32
    var ControlHeight float64
    var ControlRadius float64?
    var PanelRadius float64?
    var BorderWidth float64
    var Spacing float64
    var TransitionMs float64
    internal var ReducedMotion bool
    var LineHeight float64 = 1.4
    var LabelFontSize float64 = 12.0
    var LabelFontWeight int32 = 500
    var CaptionFontSize float64 = 12.0
    var CaptionFontWeight int32 = 400
    var HeadingFontSize float64 = 20.0
    var HeadingFontWeight int32 = 600
    var ControlMinWidth float64 = 64.0
    var ControlPadding float64 = 12.0
    var ControlGap float64 = 8.0
    var PanelPadding float64 = 16.0
    var BackdropColor Color = Color.Rgba(0, 0, 0, 204)
    var GlassColor Color?
    var RowInset float64
    var Selection SelectionStyle
    var Controls ControlStyle
    var HighlightColor Color
    var HairlineColor Color
    var ScrollbarColor Color
    var OverlayBlur float64 = 24.0
    var Direction Direction

    internal prop RightToLeft bool { get -> Direction == Goo.Direction.RightToLeft }

    var Culture CultureInfo?
    var Translate Func[string, string?]?

    internal prop Locale CultureInfo { get -> Culture ?? CultureInfo.CurrentCulture }

    internal func Text(english string) string -> Translate?.Invoke(english) ?? english

    internal func Text(english string, value object) string -> String.Format(Locale, Text(english), value)

    internal func Text(english string, first object, second object) string ->
        String.Format(Locale, Text(english), first, second)

    shared {
        internal let Key Context[int32] = Context[int32](0)
        private let bridges ConditionalWeakTable[Window, WidgetPreferencesBridge] =
            ConditionalWeakTable[Window, WidgetPreferencesBridge]()

        private func ensureBridge(window Window) {
            if !bridges.TryGetValue(window, out var _) {
                bridges.Add(window, WidgetPreferencesBridge(window))
            }
        }

        private func tryCurrentWindow() Window? {
            try {
                return Key.Window
            } catch (_ InvalidOperationException) {
                return nil
            }
        }

        internal func Read() WidgetTheme {
            let active = Goo.Theme.Read()
            let window = tryCurrentWindow()
            if let w = window {
                ensureBridge(w)
                let _ = Key.Read()
                return From(active, w.Preferences)
            }
            return From(active, PlatformPreferences{})
        }

        internal func Read(window Window) WidgetTheme {
            ensureBridge(window)
            return From(Goo.Theme.Read(window), window.Preferences)
        }
    }
}
