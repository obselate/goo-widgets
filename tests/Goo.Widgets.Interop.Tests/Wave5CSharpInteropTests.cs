using System.Globalization;
using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class Wave5HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class Wave5CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed record PersonRow(string Id, string Name);

file sealed class CSharpWave5Cell : Cell
{
    public string SelectedList { get; private set; } = "a";
    public string SelectedTree { get; private set; } = "n1";
    public string SelectedCombo { get; private set; } = "o1";
    public DateOnly SelectedDate { get; private set; } = new(2026, 6, 15);
    public TimeOnly? SelectedTime { get; private set; } = new TimeOnly(10, 30);
    public Color SelectedColor { get; private set; } = Color.Rgb(0, 128, 255);
    public IReadOnlyList<DataGridSortColumn> Sorts { get; private set; } = [];

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new VirtualItems<int>([1, 2, 3], 60, 24, i => $"vi-{i}", i => new Text($"V{i}")) { Style = new Style { Width = 200, Height = 30 } },
            new VirtualRows<int>([1, 2], 24, i => $"vr-{i}", i => new Text($"R{i}")) { Style = new Style { Width = 200, Height = 50 } },
            new ListView([new ListViewItem("a", "C# List A"), new ListViewItem("b", "C# List B")], SelectedList, id => SelectedList = id) { Style = new Style { Height = 80 } },
            new TreeView([new TreeNode("n1", "C# Tree 1"), new TreeNode("n2", "C# Tree 2")], SelectedTree, id => SelectedTree = id) { Style = new Style { Height = 80 } },
            new ComboBox([new SelectionItem("o1", "C# Opt 1"), new SelectionItem("o2", "C# Opt 2")], SelectedCombo, id => SelectedCombo = id) { Label = "C# Combo" },
            new Calendar(SelectedDate, d => SelectedDate = d) { Culture = CultureInfo.InvariantCulture },
            new DatePicker(SelectedDate, d => { if (d.HasValue) SelectedDate = d.Value; }) { Culture = CultureInfo.InvariantCulture, Label = "C# Date" },
            new TimePicker(SelectedTime, t => SelectedTime = t) { Culture = CultureInfo.InvariantCulture, Use24Hour = true, Label = "C# Time" },
            new ColorPicker(SelectedColor, c => SelectedColor = c) { Compact = true, AccessibilityName = "C# Color" },
            new DataGrid<PersonRow>(
                [new DataGridColumn<PersonRow>("name", "C# Name", r => r.Name, 160) { Sortable = true }],
                [new PersonRow("1", "Ada"), new PersonRow("2", "Grace")],
                r => r.Id)
            {
                Sorts = Sorts,
                OnSortChange = s => Sorts = s,
                Style = new Style { Width = 300, Height = 120 },
            },
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave5CSharpInteropTests
{
    [Fact]
    public void AllWave5WidgetsComposeImplicitlyAndInvokeCSharpCallbacks()
    {
        using var host = new Wave5HeadlessHost();
        host.Resize(800, 1200, 800, 1200);
        var a11y = new Wave5CaptureAccessibility();
        var cell = new CSharpWave5Cell();
        var window = new Window { Root = cell };
        AccessibilityHost.SetAdapter(window, a11y);
        window.Attach(host);
        host.SetFocused(true);
        var dt = TimeSpan.FromMilliseconds(16);
        host.RenderFrame(dt);
        host.RenderFrame(dt);

        var listB = FindByName(a11y.Tree?.Root, "C# List B");
        Assert.NotNull(listB);
        Assert.True(AccessibilityHost.PerformAction(window, listB!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("b", cell.SelectedList);

        var combo = FindByName(a11y.Tree?.Root, "C# Combo");
        Assert.NotNull(combo);
        Assert.True(AccessibilityHost.PerformAction(window, combo!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        var opt2 = FindByName(a11y.Tree?.Root, "C# Opt 2");
        Assert.NotNull(opt2);
        Assert.True(AccessibilityHost.PerformAction(window, opt2!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("o2", cell.SelectedCombo);

        var hour = FindByName(a11y.Tree?.Root, "Hour");
        Assert.NotNull(hour);
        Assert.True(AccessibilityHost.PerformAction(window, hour!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(dt);
        Assert.Equal(new TimeOnly(11, 30), cell.SelectedTime);

        var wheel = FindByName(a11y.Tree?.Root, "C# Color color wheel");
        Assert.NotNull(wheel);
        Assert.True(AccessibilityHost.PerformAction(window, wheel!.Id, AccessibilityActionRequest.SetValue("240,80")));
        host.RenderFrame(dt);
        Assert.NotEqual(Color.Rgb(0, 128, 255), cell.SelectedColor);

        var sortHeader = FindByName(a11y.Tree?.Root, "C# Name");
        Assert.NotNull(sortHeader);
        Assert.True(AccessibilityHost.PerformAction(window, sortHeader!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Single(cell.Sorts);
        Assert.Equal("name", cell.Sorts[0].ColumnId);
    }

    private static AccessibilityNode? FindByName(AccessibilityNode? node, string name)
    {
        if (node is null) return null;
        if (node.Name == name) return node;
        foreach (var child in node.Children)
        {
            var found = FindByName(child, name);
            if (found is not null) return found;
        }
        return null;
    }
}
