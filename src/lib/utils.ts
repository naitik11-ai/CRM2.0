import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateUnitOptions() {
  // This function is no longer needed since the unit number is a text input.
  // I'm keeping it here to avoid breaking changes in case it's used elsewhere,
  // but it can be safely removed if it's not.
  const flatUnits: { value: string; label: string }[] = [];
  for (let floor = 1; floor <= 10; floor++) {
    for (let unit = 1; unit <= 4; unit++) {
      const unitNumber = `${floor}0${unit}`;
      flatUnits.push({ value: unitNumber, label: `Unit ${unitNumber}` });
    }
  }

  const rowHouseUnits: { value: string; label: string }[] = [];
  for (let i = 1; i <= 10; i++) {
    rowHouseUnits.push({ value: `R${i}`, label: `Row House ${i}` });
  }
  
  return { flatUnits, rowHouseUnits };
}
