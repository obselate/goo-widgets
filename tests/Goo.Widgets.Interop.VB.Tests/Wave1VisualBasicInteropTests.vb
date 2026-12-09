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
                New RatingControl(3.0)
            }
        }
    End Function
End Class

Public NotInheritable Class Wave1VisualBasicInteropTests
    <Fact>
    Public Sub VisualBasicCanComposeAndActivateWave1AndWave2Widgets()
        Using host As New VbHeadlessHost()
            host.Resize(800, 600, 800, 600)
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
