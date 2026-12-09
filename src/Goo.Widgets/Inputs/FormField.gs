package Goo.Widgets

import Goo

/// Shared label, description, help, and error presentation for a form control.
public data struct FormField {
    private var key string?
    private var handle ElementHandle?
    private var label string?
    private var required bool
    private var description string?
    private var help Blob?
    private var error string?
    private var invalid bool
    private var labelFor ElementHandle?
    private var content Blob?
    private var className string?
    private var style Style?

    /// Creates an empty form field.
    public init() { }

    /// Creates a form field with a label, control content, optional description, and optional error message.
    public init(label string, content Blob, description string? = nil, error string? = nil) {
        this.label = label
        this.content = content
        this.description = description
        this.error = error
    }

    /// Gets the reconciliation key for the root container.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the visible field label. Nil omits the label.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets whether the field is marked required visually and semantically.
    public prop Required bool {
        get -> required;
        init -> required = value
    }
    /// Gets supporting text shown below the control. Nil omits it.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets optional custom help content shown after the description.
    public prop Help Blob? {
        get -> help;
        init -> help = value
    }
    /// Gets validation error text shown with alert semantics. Nil omits it.
    public prop Error string? {
        get -> error;
        init -> error = value
    }
    /// Gets whether the field is marked invalid even without an error message.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets the inner control handle to label and focus when the label is clicked.
    public prop LabelFor ElementHandle? {
        get -> labelFor;
        init -> labelFor = value
    }
    /// Gets the main form control content.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets additional style classes applied to the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds the labelled control and its supporting text.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let isInvalid = invalid || error != nil
        let labelHandle = ElementHandle()
        let descHandle = ElementHandle()
        let errHandle = ElementHandle()
        let root = Column{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.FormFieldDefault,
            Class: className,
            BasedOn: style,
        }

        if let labelText = label {
            let focusTarget = labelFor
            var onLabelClick Callback = Callback.Empty
            if let target = focusTarget {
                onLabelClick = () -> {
                    let _ = target.Focus()
                }
            }
            root.Add(
                Text{
                    Key: "label",
                    Handle: labelHandle,
                    Content: required ? "${labelText} *" : labelText,
                    DefaultStyle: tokens.FieldLabelDefault,
                    OnClick: onLabelClick,
                }
            )
        }

        if let control = content {
            if label != nil || description != nil || error != nil || required || isInvalid {
                let relations = AccessibilityRelationships{
                    LabelledBy: label != nil ? []ElementHandle{labelHandle} : []ElementHandle{},
                    DescribedBy: description != nil
                    ? (error != nil ? []ElementHandle{descHandle, errHandle} : []ElementHandle{descHandle})
                    : (error != nil ? []ElementHandle{errHandle} : []ElementHandle{}),
                    ErrorMessage: isInvalid && error != nil ? []ElementHandle{errHandle} : []ElementHandle{},
                }
                root.Add(
                    Accessibility.Attach(control, labelFor, relations, required ? true : nil, isInvalid ? true : nil)
                )
            } else {
                root.Add(control)
            }
        }

        if let descText = description {
            root.Add(
                Text{
                    Key: "description",
                    Handle: descHandle,
                    Content: descText,
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                }
            )
        }

        if let helpBlob = help {
            root.Add(helpBlob)
        }

        if let errText = error {
            root.Add(
                Text{
                    Key: "error",
                    Handle: errHandle,
                    Content: errText,
                    DefaultStyle: tokens.ErrorTextDefault,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Alert,
                        Name: errText,
                        Live: AccessibilityLive.Polite,
                    },
                }
            )
        }

        return root
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget FormField) Blob -> widget.Build()
}
