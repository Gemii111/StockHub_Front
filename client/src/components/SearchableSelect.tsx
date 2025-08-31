import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Option {
  value: string;
  label: string;
  flag?: string;
  phoneCode?: string;
}

interface SearchableSelectProps {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  label,
  placeholder,
  options,
  value,
  onChange,
  className,
  disabled = false
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOption, setSelectedOption] = useState<Option | null>(
    options.find(opt => opt.value === value) || null
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const option = options.find(opt => opt.value === value);
    setSelectedOption(option || null);
  }, [value, options]);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (option.phoneCode && option.phoneCode.includes(searchQuery))
  );

  const handleSelect = (option: Option) => {
    setSelectedOption(option);
    onChange(option.value);
    setIsOpen(false);
    setSearchQuery('');
  };

  const toggleOpen = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen) {
        setSearchQuery('');
      }
    }
  };

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <Label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </Label>
      
      <div className="relative">
        <button
          type="button"
          onClick={toggleOpen}
          disabled={disabled}
          className={cn(
            "relative w-full bg-white border border-gray-300 rounded-lg px-3 py-3 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200",
            disabled && "bg-gray-50 cursor-not-allowed",
            isOpen && "ring-2 ring-primary border-primary"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {selectedOption?.flag && (
                <span className="text-lg">{selectedOption.flag}</span>
              )}
              <span className={cn(
                "block truncate",
                selectedOption ? "text-gray-900" : "text-gray-500"
              )}>
                {selectedOption ? selectedOption.label : placeholder}
              </span>
            </div>
            <ChevronDown 
              className={cn(
                "h-4 w-4 text-gray-400 transition-transform duration-200",
                isOpen && "transform rotate-180"
              )} 
            />
          </div>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-hidden animate-in slide-in-from-top-2 duration-200">
            <div className="p-2 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="pl-10 pr-3 py-2 text-sm border-0 focus:ring-0 focus:outline-none"
                  autoFocus
                />
              </div>
            </div>
            
            <div className="max-h-48 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "w-full px-3 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors duration-150",
                      option.value === value && "bg-primary/5 text-primary"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {option.flag && (
                          <span className="text-lg">{option.flag}</span>
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {option.label}
                        </span>
                        {option.phoneCode && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {option.phoneCode}
                          </span>
                        )}
                      </div>
                      {option.value === value && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-3 py-4 text-center text-sm text-gray-500">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
