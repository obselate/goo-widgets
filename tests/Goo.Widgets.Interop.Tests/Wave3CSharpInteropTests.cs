using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class Wave3HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class Wave3CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed class CSharpWave3Cell : Cell
{
    public string Text { get; private set; } = "hello";
    public string Notes { get; private set; } = "line 1";
    public double Number { get; private set; } = 4.0;
    public IReadOnlyList<string> Tokens { get; private set; } = ["one"];
    public string Selected { get; private set; } = "";
    public double Level { get; private set; } = 0.2;

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new FormField("Field", new TextField(Text, (Action<string>)(v => Text = v), "Type")),
            new TextArea(Notes, (Action<string>)(v => Notes = v), "Notes") { Label = "C# Notes" },
            new NumberInput(Number, (Action<double>)(v => Number = v), 0.0, 20.0, 2.0) { Label = "Count" },
            new TokenInput(Tokens, (Action<IReadOnlyList<string>>)(v => Tokens = v), "Add") { AccessibilityName = "C# Tokens" },
            new SearchList([new SelectionItem("k1", "Item One"), new SelectionItem("k2", "Item Two")], Selected, (Action<string>)(id => Selected = id)),
            new Slider(Level, (Action<double>)(v => Level = v), 0.0, 1.0) { Label = "C# Slider", Step = 0.2 },
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave3CSharpInteropTests
{
    [Fact]
    public void AllWave3WidgetsComposeImplicitlyAndInvokeCSharpCallbacks()
    {
        using var host = new Wave3HeadlessHost();
        host.Resize(800, 900, 800, 900);
        var a11y = new Wave3CaptureAccessibility();
        var cell = new CSharpWave3Cell();
        var window = new Window { Root = cell, AccessibilityAdapter = a11y };
        window.Attach(host);
        host.SetFocused(true);
        host.RenderFrame(0.016);
        host.RenderFrame(0.016);

        var count = FindByName(a11y.Tree?.Root, "Count");
        Assert.NotNull(count);
        Assert.True(window.PerformAccessibilityAction(count!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(0.016);
        Assert.Equal(6.0, cell.Number);

        var itemTwo = FindByName(a11y.Tree?.Root, "Item Two");
        Assert.NotNull(itemTwo);
        Assert.True(window.PerformAccessibilityAction(itemTwo!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.Equal("k2", cell.Selected);

        var slider = FindByName(a11y.Tree?.Root, "C# Slider");
        Assert.NotNull(slider);
        Assert.True(window.PerformAccessibilityAction(slider!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(0.016);
        Assert.Equal(0.4, cell.Level, 4);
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
