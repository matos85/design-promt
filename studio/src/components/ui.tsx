import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const autoId = useId()
  const child = Children.only(children)
  let controlId = autoId
  let linked: ReactNode = children
  if (isValidElement(child)) {
    const el = child as ReactElement<{ id?: string }>
    controlId = el.props.id || autoId
    linked = cloneElement(el, { id: controlId })
  }
  return (
    <div className="field">
      <label htmlFor={controlId}>{label}</label>
      {linked}
    </div>
  )
}

export function TextInput({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label}>
      <input {...props} />
    </Field>
  )
}

export function TextArea({
  label,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label}>
      <textarea {...props} />
    </Field>
  )
}

export function SelectField({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label}>
      <select {...props}>{children}</select>
    </Field>
  )
}
