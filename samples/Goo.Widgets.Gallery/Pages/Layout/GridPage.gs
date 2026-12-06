package Goo.Widgets.Gallery.Pages.Layout

import Goo
import Goo.Widgets.Gallery
import Goo.Widgets.Layout
import Grid = Goo.Widgets.Layout.Grid
import GridTrack = Goo.Widgets.Layout.GridTrack

internal class GridExample : Cell {
    private var narrow bool
    private var clicks int32
    public override func Build() Blob -> Container{
        Gap: 18,
        Button{
            BackgroundColor: Color.Parse("#244753"),
            Padding: 10,
            BorderRadius: 5,
            Color: Color.Parse("#bcf3ff"),
            OnClick: () -> {
                narrow = !narrow
            },
            Text{Content: narrow ? "Width 340": "Width 610"}
        },
        Grid{
            Width: narrow ? 340.0: 610.0,
            ColumnGap: 16,
            RowGap: 14,
            Columns: []GridTrack{GridTrack.Auto(70.0, 120.0), GridTrack.Fraction(1, 80), GridTrack.Fixed(70)},
            Rows: []GridTrack{GridTrack.Auto(), GridTrack.Auto(), GridTrack.Auto(), GridTrack.Auto()},
            Items: []GridItem{
                GridItem{Id: "heading", ColumnSpan: 3, Content: Text{Content: "Project settings", FontSize: 24}},
                GridItem{Id: "name-label", Row: 1, Content: Text{Content: "Name"}},
                GridItem{Id: "name", Row: 1, Column: 1, Content: Text{Content: "Field notes"}},
                GridItem{
                    Id: "status",
                    Row: 1,
                    Column: 2,
                    RowSpan: 2,
                    Content: Container{
                        Padding: 8,
                        BackgroundColor: Color.Parse("#173f36"),
                        BorderRadius: 5,
                        Text{Content: "Shared", FontSize: 12, Color: Color.Parse("#8de6c9")}
                    }
                },
                GridItem{Id: "description-label", Row: 2, Content: Text{Content: "Description"}},
                GridItem{
                    Id: "description",
                    Row: 2,
                    Column: 1,
                    Content: Text{
                        Content: "Notes from the spring field survey, grouped by site and sorted by date of the first visit.",
                        FontSize: 15
                    }
                },
                GridItem{
                    Id: "action",
                    Row: 3,
                    Column: 1,
                    ColumnSpan: 2,
                    Content: Button{
                        Padding: 10,
                        BackgroundColor: Color.Parse("#37304f"),
                        Color: Color.Parse("#dbcafa"),
                        BorderRadius: 5,
                        OnClick: () -> {
                            clicks++
                        },
                        Text{Content: "Clicks " + clicks.ToString()}
                    }
                },
            },
        }
    }
}

internal class GridPage : GalleryPage {
    override func Title() string -> "Grid"

    override func Build() Blob -> Cell.Mount[GridExample]("grid-example")
}
