"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function ProductFilter({ categories, subCategories, brands }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State เก็บค่าที่เลือก
  const [selectedCats, setSelectedCats] = useState(searchParams.getAll("category"));
  const [selectedSubs, setSelectedSubs] = useState(searchParams.getAll("sub_category"));
  const [selectedBrands, setSelectedBrands] = useState(searchParams.getAll("brand"));

  // ฟังก์ชันอัปเดต URL
  const updateUrl = (key, values) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    values.forEach(v => params.append(key, v));
    router.push(`/products?${params.toString()}`, { scroll: false });
  };

  // Generic Handler สำหรับ Checkbox
  const handleCheck = (value, currentList, setList, key) => {
    const newList = currentList.includes(value)
      ? currentList.filter(item => item !== value)
      : [...currentList, value];
    
    setList(newList);
    updateUrl(key, newList);
  };

  const clearFilters = () => {
    setSelectedCats([]);
    setSelectedSubs([]);
    setSelectedBrands([]);
    router.push("/products");
  };

  return (
    <div className="space-y-8">
      
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-slate-900">ตัวกรองสินค้า</h3>
        {(selectedCats.length > 0 || selectedSubs.length > 0 || selectedBrands.length > 0) && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-2">
                <RotateCcw size={12} className="mr-1"/> ล้างค่า
            </Button>
        )}
      </div>
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">ประเภทสินค้า</h4>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${selectedCats.includes(cat) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white group-hover:border-blue-400'}`}>
                {selectedCats.includes(cat) && <Check size={14} className="text-white" />}
              </div>
              <input type="checkbox" hidden checked={selectedCats.includes(cat)} onChange={() => handleCheck(cat, selectedCats, setSelectedCats, "category")} />
              <span className={`text-sm ${selectedCats.includes(cat) ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>{cat}</span>
            </label>
          ))}
        </div>
      </div>
      <Separator />
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">หมวดหมู่ย่อย</h4>
        <div className="space-y-2 max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 pr-2">
          {subCategories.map((sub) => (
            <label key={sub} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${selectedSubs.includes(sub) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white group-hover:border-blue-400'}`}>
                {selectedSubs.includes(sub) && <Check size={14} className="text-white" />}
              </div>
              <input type="checkbox" hidden checked={selectedSubs.includes(sub)} onChange={() => handleCheck(sub, selectedSubs, setSelectedSubs, "sub_category")} />
              <span className={`text-sm ${selectedSubs.includes(sub) ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>{sub}</span>
            </label>
          ))}
        </div>
      </div>
      <Separator />
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">แบรนด์</h4>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${selectedBrands.includes(brand) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white group-hover:border-blue-400'}`}>
                {selectedBrands.includes(brand) && <Check size={14} className="text-white" />}
              </div>
              <input type="checkbox" hidden checked={selectedBrands.includes(brand)} onChange={() => handleCheck(brand, selectedBrands, setSelectedBrands, "brand")} />
              <span className={`text-sm ${selectedBrands.includes(brand) ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>{brand}</span>
            </label>
          ))}
        </div>
      </div>

    </div>
  );
}