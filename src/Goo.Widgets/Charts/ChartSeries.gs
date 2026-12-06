package Goo.Widgets.Charts

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.Globalization

/// A stable, labeled nonnegative quantity. The host owns metric and color policy.
public data struct ChartSeries {
    /// Required unique identity.
    var Id string?
    /// Required human-readable label.
    var Label string?
    /// Finite, nonnegative quantity.
    var Value float64
    /// Series fill. Nil resolves to the indexed theme series palette, or accent when empty.
    var Color Color?
}

/// Resolved data passed to chart customization factories.
public data struct ChartSegment {
    /// Source entry with resolved color.
    var Series ChartSeries
    /// Fraction of the total, or zero for an empty total.
    var Fraction float64
    /// Original series index.
    var Index int32
    /// Accessible label containing name, value, and percentage.
    var Summary string?
}

internal class ChartParts {
    shared {
        internal func Resolve(series[]ChartSeries, theme WidgetTheme)[]ChartSegment {
            let ids = HashSet[string](StringComparer.Ordinal)
            var scale = 0.0
            for item in series {
                if String.IsNullOrEmpty(item.Id) || !ids.Add(item.Id!!) || String.IsNullOrWhiteSpace(item.Label) {
                    throw ArgumentException("Chart series require unique IDs and nonempty labels.")
                }
                if !Double.IsFinite(item.Value) || item.Value < 0.0 {
                    throw ArgumentOutOfRangeException("Chart series value")
                }
                scale = Math.Max(scale, item.Value)
            }
            var total = 0.0
            if scale > 0.0 {
                for item in series {
                    total += item.Value / scale
                }
            }
            let result = [series.Length]ChartSegment
            for index in 0 ... series.Length {
                let item = series[index]with{
                    Color = series[index].Color ?? (theme.SeriesPalette.Length > 0
                        ? theme.SeriesPalette[index % theme.SeriesPalette.Length]: theme.AccentColor)
                }
                let fraction = total > 0.0 ? (item.Value / scale) / total: 0.0
                result[index] = ChartSegment{
                    Series: item,
                    Fraction: fraction,
                    Index: index,
                    Summary: item.Label + ": " + item.Value.ToString("G6", theme.Locale) +
                        " (" +
                        (fraction * 100.0).ToString("0.#", theme.Locale) + "%)"
                }
            }
            return result
        }

        internal func Wire(blob Blob, segment ChartSegment, activate Action[string]?, hover Action[string?]?) {
            let id = segment.Series.Id!!
            blob.Key = id
            blob.Focusable = activate != nil
            blob.OnClick = activate == nil ? nil: () -> activate?.Invoke(id)
            WidgetKeyBindings.BindActivation(blob)
            blob.OnPointerEnter = hover == nil ? nil: (e PointerEvent) -> hover?.Invoke(id)
            blob.OnPointerLeave = hover == nil ? nil: (e PointerEvent) -> hover?.Invoke(nil)
            let blobAccessibility = if let configured = blob.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            blobAccessibility.Role = activate == nil ? AccessibilityRole.Image: AccessibilityRole.Button
            blobAccessibility.Name = segment.Summary!!
            blob.Accessibility = blobAccessibility
        }

        internal func Legend[T](owner T, segments[]ChartSegment, label Func[T, ChartSegment, Text, Text]?, theme WidgetTheme) Container {
            let root = Container{
                FlexDirection: FlexDirection.Row,
                FlexWrap: FlexWrap.Wrap,
                Gap: theme.Spacing * 3.0,
                LineHeight: theme.LineHeight,
            }
            for segment in segments {
                var text = Text{
                    Content: segment.Summary!!,
                    Color: theme.TextColor,
                    FontFamily: theme.FontFamily,
                    FontSize: theme.CaptionFontSize,
                    FontWeight: theme.CaptionFontWeight,
                }
                if let create = label {
                    text = create(owner, segment, text)
                }
                root.Children.Add(
                    Container{
                        Key: segment.Series.Id!!,
                        FlexDirection: FlexDirection.Row,
                        AlignItems: AlignItems.Center,
                        Gap: theme.ControlGap,
                        Container{
                            Width: theme.Spacing * 2.0,
                            Height: theme.Spacing * 2.0,
                            BorderRadius: theme.ControlRadius!! / 2.0,
                            BackgroundColor: segment.Series.Color!!,
                            Accessibility: Accessibility{Hidden: true}
                        },
                        text
                    }
                )
            }
            return root
        }

        internal func Summary(segments[]ChartSegment, theme WidgetTheme) string {
            let labels = List[string]()
            for segment in segments {
                labels.Add(segment.Summary!!)
            }
            return labels.Count == 0 ? theme.Text("No data"): String.Join("; ", labels)
        }
    }
}
