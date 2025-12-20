"use client"

import * as React from "react"
import { Circle } from "lucide-react"
import { cn } from "../../lib/utils/utils"

type RadioGroupContextValue = {
  value: string
  onChange: (value: string) => void
  name?: string
  disabled?: boolean
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null)

const useRadioGroup = () => {
  const context = React.useContext(RadioGroupContext)
  if (!context) {
    throw new Error("RadioGroup components must be used within RadioGroup")
  }
  return context
}

interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string
  onChange: (value: string) => void
  name?: string
  disabled?: boolean
  orientation?: "vertical" | "horizontal"
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, onChange, name, disabled, orientation = "vertical", ...props }, ref) => {
    return (
      <RadioGroupContext.Provider value={{ value, onChange, name, disabled }}>
        <div
          ref={ref}
          role="radiogroup"
          aria-orientation={orientation}
          className={cn("grid gap-2", orientation === "horizontal" ? "grid-flow-col" : "", className)}
          {...props}
        />
      </RadioGroupContext.Provider>
    )
  }
)
RadioGroup.displayName = "RadioGroup"

interface RadioGroupItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  id?: string
  disabled?: boolean
}

const RadioGroupItem = React.forwardRef<HTMLDivElement, RadioGroupItemProps>(
  ({ className, value, id, disabled, children, ...props }, ref) => {
    const { value: selectedValue, onChange, name, disabled: groupDisabled } = useRadioGroup()
    const isSelected = selectedValue === value
    const isDisabled = disabled || groupDisabled
    const itemId = id || `${name}-${value}`

    return (
      <div
        ref={ref}
        className={cn("flex items-center space-x-2", isDisabled && "opacity-50 cursor-not-allowed", className)}
        {...props}
      >
        <button
          type="button"
          role="radio"
          aria-checked={isSelected}
          aria-disabled={isDisabled}
          disabled={isDisabled}
          id={itemId}
          name={name}
          onClick={() => !isDisabled && onChange(value)}
          className={cn(
            "h-4 w-4 rounded-full border-2 border-border bg-bg-elevated focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
            isSelected && "border-primary-500 text-primary-500"
          )}
        >
          {isSelected && <Circle className="h-2 w-2 fill-primary-500 text-primary-500" />}
        </button>
        <label
          htmlFor={itemId}
          className={cn("text-sm font-medium leading-none text-text-primary cursor-pointer", isDisabled && "cursor-not-allowed")}
        >
          {children}
        </label>
      </div>
    )
  }
)
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }