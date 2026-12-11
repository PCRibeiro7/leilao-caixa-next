"use client";

import { CSSProperties, useCallback, useRef, useState } from "react";
import { DropdownMenuCheckboxItemProps } from "@radix-ui/react-dropdown-menu";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "./input";

export type Checked = DropdownMenuCheckboxItemProps["checked"];

type DropdownMenuCheckboxOption = {
    label: string;
    display?: string;
    checked: Checked;
    icon?: {
        style?: CSSProperties;
        className?: string;
    };
};

type DropdownMenuCheckboxGroup = {
    label: string;
    options: DropdownMenuCheckboxOption[];
    toggleAll?: () => void;
};

type DropdownMenuCheckboxesProps = {
    title: string;
    availableOptions?: DropdownMenuCheckboxOption[];
    groups?: DropdownMenuCheckboxGroup[];
    onCheckedChange: (label: string, checked: Checked) => void;
    clearSelection?: () => void;
};

export function DropdownMenuCheckboxes(props: DropdownMenuCheckboxesProps) {
    const { title, availableOptions = [], groups, onCheckedChange, clearSelection } = props;
    const [visibleOptionsCount, setVisibleOptionsCount] = useState(20);

    const inputRef = useRef<HTMLInputElement>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");

    const allOptions = groups ? groups.flatMap((group) => group.options) : availableOptions;
    const normalize = (value: string) =>
        value
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .toLowerCase();
    const query = normalize(search.trim());
    const matchesSearch = (option: DropdownMenuCheckboxOption) =>
        normalize(option.display ?? option.label).includes(query);

    const filteredAvailableOptions = allOptions.filter(matchesSearch);

    const filteredGroups = groups
        ?.map((group) => ({
            ...group,
            allOptions: group.options,
            options: group.options.filter(matchesSearch),
        }))
        .filter((group) => group.options.length > 0);

    let remainingVisibleOptions = visibleOptionsCount;
    const visibleGroups = filteredGroups
        ?.map((group) => {
            const options = group.options.slice(0, remainingVisibleOptions);
            remainingVisibleOptions -= options.length;

            return {
                ...group,
                options,
            };
        })
        .filter((group) => group.options.length > 0);

    const visibleOptions = filteredAvailableOptions.slice(0, visibleOptionsCount);

    const handleScroll = useCallback(
        (e: React.UIEvent<HTMLDivElement>) => {
            const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
            const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

            const hiddenOptions = filteredAvailableOptions.length - visibleOptionsCount;

            if (distanceFromBottom < 50 && hiddenOptions > 0) {
                setVisibleOptionsCount((prev) => prev + 20);
            }
        },
        [filteredAvailableOptions.length, visibleOptionsCount],
    );

    return (
        <DropdownMenu
            open={isOpen}
            onOpenChange={(open) => {
                setIsOpen(open);
                if (!open) {
                    setSearch("");
                    setVisibleOptionsCount(20);
                }
            }}
        >
            <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" className="h-11 w-full justify-between rounded-xl px-3">
                    <span className="truncate">{title}</span>
                    {allOptions.some((option) => option.checked) && (
                        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-xs tabular-nums">
                            {allOptions.filter((option) => option.checked).length}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="z-[60] w-64">
                {clearSelection && allOptions.some((option) => option.checked) && (
                    <DropdownMenuLabel>
                        <Button type="button" className="w-full" variant="outline" onClick={clearSelection}>
                            Limpar seleção
                        </Button>
                    </DropdownMenuLabel>
                )}
                <div
                    onKeyDown={(event) => {
                        if (event.key.length === 1) event.stopPropagation();
                        if (event.key === "Enter") event.preventDefault();
                    }}
                >
                    <Input
                        type="search"
                        aria-label={`Buscar em ${title}`}
                        placeholder="Buscar..."
                        className="w-full"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        ref={inputRef}
                    />
                </div>
                <DropdownMenuSeparator />
                <div className="max-h-[40dvh] overflow-y-auto" onScroll={handleScroll}>
                    {visibleGroups
                        ? visibleGroups.map((group, groupIndex) => (
                              <div key={group.label}>
                                  {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
                                  <DropdownMenuLabel className="space-y-2">
                                      <span>{group.label}</span>
                                      {group.toggleAll ? (
                                          <Button
                                              type="button"
                                              className="w-full"
                                              variant="outline"
                                              onClick={group.toggleAll}
                                          >
                                              {group.allOptions.every((option) => option.checked)
                                                  ? `Remover ${group.label}`
                                                  : `Selecionar ${group.label}`}
                                          </Button>
                                      ) : null}
                                  </DropdownMenuLabel>
                                  {group.options.map((option) => (
                                      <DropdownMenuCheckboxItem
                                          className="cursor-pointer"
                                          key={option.label}
                                          checked={option.checked}
                                          onSelect={(event) => event.preventDefault()}
                                          onCheckedChange={(checked) => onCheckedChange(option.label, checked)}
                                      >
                                          {option.icon ? (
                                              <i className={option.icon.className} style={option.icon.style}></i>
                                          ) : null}
                                          {option.display || option.label}
                                      </DropdownMenuCheckboxItem>
                                  ))}
                              </div>
                          ))
                        : visibleOptions.map((option) => (
                              <DropdownMenuCheckboxItem
                                  className="cursor-pointer"
                                  key={option.label}
                                  checked={option.checked}
                                  onSelect={(event) => event.preventDefault()}
                                  onCheckedChange={(checked) => onCheckedChange(option.label, checked)}
                              >
                                  {option.icon ? (
                                      <i className={option.icon.className} style={option.icon.style}></i>
                                  ) : null}
                                  {option.display || option.label}
                              </DropdownMenuCheckboxItem>
                          ))}
                    {filteredAvailableOptions.length === 0 && (
                        <DropdownMenuLabel className="text-center">Nenhum resultado encontrado</DropdownMenuLabel>
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
