Imports System
Imports System.Collections.Generic
Imports Goo
Imports Goo.Embedding
Imports Goo.Widgets
Imports Xunit

Friend NotInheritable Class VbHeadlessHost
    Inherits EmbeddedWindowHost

    Protected Overrides Sub RequestFrame()
    End Sub
End Class

Friend NotInheritable Class VbCaptureAccessibility
    Implements AccessibilityAdapter

    Public Property Tree As AccessibilityTree

    Public Sub Update(nextTree As AccessibilityTree) Implements AccessibilityAdapter.Update
        Tree = nextTree
    End Sub
End Class

Friend NotInheritable Class VbWave1Cell
    Inherits Cell

    Public Property Clicks As Integer
    Public Property Enabled As Boolean
    Public Property Choice As String = "a"
    Public Property Level As Double = 0.5
    Public Property ActiveTab As String = "t1"
    Public Property Expanded As Boolean
    Public Property SortCount As Integer

    Protected Overrides Function Build() As Blob
        Return New Column With {
            .Gap = 8,
            .Children = New List(Of Blob) From {
                New Card With {
                    .Title = "VB Card",
                    .Content = New Badge("New", Tone.Info),
                    .OnClick = New Callback(New Action(Sub() Clicks += 1))
                },
                New Banner("VB Ready", Tone.Success),
                New ProgressBar(0.75, Tone.Info),
                New Spinner(16, "VB Loading"),
                New EmptyState("VB Empty"),
                New Kbd(Key.K, KeyModifiers.Ctrl),
                New ActionButton("VB Run", New Callback(New Action(Sub() Clicks += 1)), ButtonVariant.Primary),
                New Checkbox(Enabled, New Callback(Of Boolean)(New Action(Of Boolean)(Sub(v) Enabled = v)), "VB Check"),
                New ToggleSwitch(Enabled, New Callback(Of Boolean)(New Action(Of Boolean)(Sub(v) Enabled = v)), "VB Switch"),
                New RadioGroup(New RadioOption() {New RadioOption("a", "VB A"), New RadioOption("b", "VB B")}, Choice, New Callback(Of String)(New Action(Of String)(Sub(v) Choice = v))),
                New ToggleGroup(New ToggleOption() {New ToggleOption("a", "VB Seg A"), New ToggleOption("b", "VB Seg B")}, Choice, New Callback(Of String)(New Action(Of String)(Sub(v) Choice = v))),
                New Stepper(New String() {"Step 1", "Step 2"}, 0),
                New RatingControl(3.0),
                New FormField("VB Field", New TextField("vb")),
                New TextArea("vb note"),
                New NumberInput(5.0),
                New TokenInput(New String() {"tag"}),
                New SearchList(New SelectionItem() {New SelectionItem("v1", "VB Item")}),
                New Slider(Level, New Callback(Of Double)(New Action(Of Double)(Sub(v) Level = v)), 0.0, 1.0) With {.Label = "VB Slider", .Step = 0.25},
                New AppBar("VB AppBar"),
                New ListRow("VB Row"),
                New Disclosure("VB Disclosure", Expanded, New Callback(Of Boolean)(New Action(Of Boolean)(Sub(v) Expanded = v)), New Text("Details")),
                New TabBar(New NavigationItem() {New NavigationItem("t1", "VB Tab 1"), New NavigationItem("t2", "VB Tab 2")}, ActiveTab, New Callback(Of String)(New Action(Of String)(Sub(v) ActiveTab = v))),
                New Breadcrumb(New BreadcrumbItem() {New BreadcrumbItem("r", "VB Root"), New BreadcrumbItem("c", "VB Child")}),
                New StatusBar(New StatusBarItem() {New StatusBarItem("sb", "VB Ready")}),
                New ComboBox(New SelectionItem() {New SelectionItem("v1", "VB Opt 1")}, "v1") With {.Label = "VB Combo"},
                New ColorPicker(Color.Rgb(0, 128, 255)) With {.Compact = True},
                New DataGrid(Of String)(
                    New DataGridColumn(Of String)() {New DataGridColumn(Of String)("val", "VB Col", Function(s) s, 120.0) With {.Sortable = True}},
                    New String() {"VB Row 1"},
                    Function(s) s) With {
                        .OnSortChange = New Callback(Of IReadOnlyList(Of DataGridSortColumn))(New Action(Of IReadOnlyList(Of DataGridSortColumn))(Sub(s) SortCount = s.Count)),
                        .Style = New Style With {.Width = 200, .Height = 80}
                    }
            }
        }
    End Function
End Class

Public NotInheritable Class Wave1VisualBasicInteropTests
    <Fact>
    Public Sub VisualBasicCanComposeAndActivateWave1ToWave5Widgets()
        Using host As New VbHeadlessHost()
            host.Resize(800, 1200, 800, 1200)
            Dim a11y As New VbCaptureAccessibility()
            Dim cell As New VbWave1Cell()
            Dim window As New Window With {.Root = cell, .AccessibilityAdapter = a11y}
            window.Attach(host)
            host.SetFocused(True)
            host.RenderFrame(0.016)

            Dim card = FindByName(a11y.Tree?.Root, "VB Card")
            Assert.NotNull(card)
            Assert.True(window.PerformAccessibilityAction(card.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.Equal(1, cell.Clicks)

            Dim check = FindByName(a11y.Tree?.Root, "VB Check")
            Assert.NotNull(check)
            Assert.True(window.PerformAccessibilityAction(check.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.True(cell.Enabled)

            Dim radioB = FindByName(a11y.Tree?.Root, "VB B")
            Assert.NotNull(radioB)
            Assert.True(window.PerformAccessibilityAction(radioB.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.Equal("b", cell.Choice)

            Dim slider = FindByName(a11y.Tree?.Root, "VB Slider")
            Assert.NotNull(slider)
            Assert.True(window.PerformAccessibilityAction(slider.Id, New AccessibilityActionRequest(AccessibilityAction.Increment)))
            host.RenderFrame(0.016)
            Assert.Equal(0.75, cell.Level, 4)

            Dim tab2 = FindByName(a11y.Tree?.Root, "VB Tab 2")
            Assert.NotNull(tab2)
            Assert.True(window.PerformAccessibilityAction(tab2.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.Equal("t2", cell.ActiveTab)

            Dim disclosure = FindByName(a11y.Tree?.Root, "VB Disclosure")
            Assert.NotNull(disclosure)
            Assert.True(window.PerformAccessibilityAction(disclosure.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.True(cell.Expanded)

            Dim gridCol = FindByName(a11y.Tree?.Root, "VB Col")
            Assert.NotNull(gridCol)
            Assert.True(window.PerformAccessibilityAction(gridCol.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.Equal(1, cell.SortCount)
        End Using
    End Sub

    Private Shared Function FindByName(node As AccessibilityNode, name As String) As AccessibilityNode
        If node Is Nothing Then Return Nothing
        If node.Name = name Then Return node
        For Each child In node.Children
            Dim found = FindByName(child, name)
            If found IsNot Nothing Then Return found
        Next
        Return Nothing
    End Function
End Class
