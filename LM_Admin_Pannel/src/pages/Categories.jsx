import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Pencil, Trash2, Plus, ChevronRight, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { getCategories, saveCategories, generateId } from "@/utils/localStorage";
import { defaultCategories } from "@/data/defaultData";
import { motion, AnimatePresence } from "framer-motion";

export default function Categories() {
  const { type } = useParams();
  const activeTab = type || "main";

  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [selectedMain, setSelectedMain] = useState("");
  const [selectedSub, setSelectedSub] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [expandedMains, setExpandedMains] = useState({});
  const [expandedSubs, setExpandedSubs] = useState({});

  const load = () => setCategories(getCategories() || defaultCategories);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const mains = {};
    const subs = {};
    categories.forEach((main) => {
      mains[main.id] = true;
      main.subCategories?.forEach((sub) => {
        subs[sub.id] = true;
      });
    });
    setExpandedMains(mains);
    setExpandedSubs(subs);
  }, [categories.length]);

  const toggleMain = (id) => {
    setExpandedMains((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSub = (id) => {
    setExpandedSubs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const persist = (updated) => {
    saveCategories(updated);
    setCategories(updated);
  };

  const addMainCategory = () => {
    if (!newName.trim()) return toast.error("Enter category name.");
    persist([...categories, { id: generateId(), name: newName.trim(), subCategories: [] }]);
    setNewName("");
    toast.success("Main category added.");
  };

  const addSubCategory = () => {
    if (!selectedMain || !newName.trim()) return toast.error("Select main category and enter name.");
    const updated = categories.map((main) =>
      main.id === selectedMain
        ? { ...main, subCategories: [...(main.subCategories || []), { id: generateId(), name: newName.trim(), childCategories: [] }] }
        : main
    );
    persist(updated);
    setNewName("");
    setExpandedMains((prev) => ({ ...prev, [selectedMain]: true }));
    toast.success("Sub category added.");
  };

  const addChildCategory = () => {
    if (!selectedMain || !selectedSub || !newName.trim()) return toast.error("Select categories and enter name.");
    const updated = categories.map((main) =>
      main.id === selectedMain
        ? {
            ...main,
            subCategories: main.subCategories.map((sub) =>
              sub.id === selectedSub
                ? { ...sub, childCategories: [...(sub.childCategories || []), { id: generateId(), name: newName.trim() }] }
                : sub
            ),
          }
        : main
    );
    persist(updated);
    setNewName("");
    setExpandedMains((prev) => ({ ...prev, [selectedMain]: true }));
    setExpandedSubs((prev) => ({ ...prev, [selectedSub]: true }));
    toast.success("Child category added.");
  };

  const deleteMain = (id) => {
    if (!window.confirm("Delete this main category and all sub/child categories?")) return;
    persist(categories.filter((c) => c.id !== id));
    toast.success("Category deleted.");
  };

  const deleteSub = (mainId, subId) => {
    if (!window.confirm("Delete this sub category?")) return;
    persist(categories.map((m) =>
      m.id === mainId ? { ...m, subCategories: m.subCategories.filter((s) => s.id !== subId) } : m
    ));
    toast.success("Sub category deleted.");
  };

  const deleteChild = (mainId, subId, childId) => {
    if (!window.confirm("Delete this child category?")) return;
    persist(categories.map((m) =>
      m.id === mainId
        ? { ...m, subCategories: m.subCategories.map((s) =>
            s.id === subId ? { ...s, childCategories: s.childCategories.filter((c) => c.id !== childId) } : s
          )}
        : m
    ));
    toast.success("Child category deleted.");
  };

  const saveEdit = (level, mainId, subId, childId) => {
    if (!editName.trim()) return;
    let updated = [...categories];
    if (level === "main") {
      updated = updated.map((m) => m.id === mainId ? { ...m, name: editName.trim() } : m);
    } else if (level === "sub") {
      updated = updated.map((m) => m.id === mainId
        ? { ...m, subCategories: m.subCategories.map((s) => s.id === subId ? { ...s, name: editName.trim() } : s) }
        : m);
    } else {
      updated = updated.map((m) => m.id === mainId
        ? { ...m, subCategories: m.subCategories.map((s) => s.id === subId
            ? { ...s, childCategories: s.childCategories.map((c) => c.id === childId ? { ...c, name: editName.trim() } : c) }
            : s) }
        : m);
    }
    persist(updated);
    setEditingId(null);
    toast.success("Category updated.");
  };

  const inputClass = "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  const tabTitles = {
    main: "Main Categories",
    sub: "Sub Categories",
    child: "Child Categories",
  };

  const hasSubs = (main) => main.subCategories?.length > 0;
  const hasChildren = (sub) => sub.childCategories?.length > 0;

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">{tabTitles[activeTab] || "Categories"}</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your 3-level category hierarchy</p>
      </div>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        {activeTab === "main" && (
          <div className="flex gap-3">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New main category name" className={`flex-1 ${inputClass}`} />
            <button onClick={addMainCategory} className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Main
            </button>
          </div>
        )}

        {activeTab === "sub" && (
          <div className="flex flex-wrap gap-3">
            <select value={selectedMain} onChange={(e) => setSelectedMain(e.target.value)} className={inputClass}>
              <option value="">Select main category</option>
              {categories.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New sub category name" className={`flex-1 min-w-[200px] ${inputClass}`} />
            <button onClick={addSubCategory} className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Sub
            </button>
          </div>
        )}

        {activeTab === "child" && (
          <div className="flex flex-wrap gap-3">
            <select value={selectedMain} onChange={(e) => { setSelectedMain(e.target.value); setSelectedSub(""); }} className={inputClass}>
              <option value="">Select main category</option>
              {categories.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <select value={selectedSub} onChange={(e) => setSelectedSub(e.target.value)} className={inputClass} disabled={!selectedMain}>
              <option value="">Select sub category</option>
              {categories.find((m) => m.id === selectedMain)?.subCategories?.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New child category name" className={`flex-1 min-w-[200px] ${inputClass}`} />
            <button onClick={addChildCategory} className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Child
            </button>
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="font-heading font-semibold mb-4">Category Tree</h3>
        <div className="space-y-2">
          {categories.map((main) => (
            <div key={main.id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2.5 bg-secondary/20 hover:bg-secondary/40 transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  {hasSubs(main) ? (
                    <button
                      onClick={() => toggleMain(main.id)}
                      className="w-6 h-6 rounded flex items-center justify-center text-primary hover:bg-primary/10 shrink-0"
                    >
                      {expandedMains[main.id] ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  ) : (
                    <span className="w-6 shrink-0" />
                  )}
                  {editingId === main.id ? (
                    <div className="flex gap-2">
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} className={`${inputClass} w-48`} />
                      <button onClick={() => saveEdit("main", main.id)} className="text-xs text-primary font-medium">Save</button>
                    </div>
                  ) : (
                    <span className="font-semibold text-sm text-foreground">{main.name}</span>
                  )}
                  {hasSubs(main) && (
                    <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                      {main.subCategories.length} sub
                    </span>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => { setEditingId(main.id); setEditName(main.name); }} className="w-7 h-7 rounded flex items-center justify-center text-primary hover:bg-primary/10"><Pencil className="w-3.5 h-3.5" /></button>
                  {activeTab === "main" && (
                    <button onClick={() => deleteMain(main.id)} className="w-7 h-7 rounded flex items-center justify-center text-destructive hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedMains[main.id] && hasSubs(main) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-border/50">
                      {main.subCategories.map((sub) => (
                        <div key={sub.id}>
                          <div className="flex items-center justify-between pl-8 pr-3 py-2 border-b border-border/30 hover:bg-secondary/20 transition-colors">
                            <div className="flex items-center gap-2 min-w-0">
                              {hasChildren(sub) ? (
                                <button
                                  onClick={() => toggleSub(sub.id)}
                                  className="w-5 h-5 rounded flex items-center justify-center text-primary hover:bg-primary/10 shrink-0"
                                >
                                  {expandedSubs[sub.id] ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              ) : (
                                <span className="w-5 shrink-0" />
                              )}
                              {editingId === sub.id ? (
                                <div className="flex gap-2">
                                  <input value={editName} onChange={(e) => setEditName(e.target.value)} className={`${inputClass} w-40`} />
                                  <button onClick={() => saveEdit("sub", main.id, sub.id)} className="text-xs text-primary font-medium">Save</button>
                                </div>
                              ) : (
                                <span className="text-sm font-medium text-muted-foreground">{sub.name}</span>
                              )}
                              {hasChildren(sub) && (
                                <span className="text-[10px] text-muted-foreground">
                                  ({sub.childCategories.length})
                                </span>
                              )}
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button onClick={() => { setEditingId(sub.id); setEditName(sub.name); }} className="w-7 h-7 rounded flex items-center justify-center text-primary hover:bg-primary/10"><Pencil className="w-3.5 h-3.5" /></button>
                              {activeTab === "sub" && (
                                <button onClick={() => deleteSub(main.id, sub.id)} className="w-7 h-7 rounded flex items-center justify-center text-destructive hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5" /></button>
                              )}
                            </div>
                          </div>

                          <AnimatePresence initial={false}>
                            {expandedSubs[sub.id] && hasChildren(sub) && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                {sub.childCategories.map((child) => (
                                  <div key={child.id} className="flex items-center justify-between pl-16 pr-3 py-1.5 border-b border-border/20 hover:bg-secondary/10 transition-colors">
                                    <span className="text-sm text-muted-foreground">
                                      {editingId === child.id ? (
                                        <div className="flex gap-2">
                                          <input value={editName} onChange={(e) => setEditName(e.target.value)} className={`${inputClass} w-36`} />
                                          <button onClick={() => saveEdit("child", main.id, sub.id, child.id)} className="text-xs text-primary font-medium">Save</button>
                                        </div>
                                      ) : child.name}
                                    </span>
                                    <div className="flex gap-1 shrink-0">
                                      <button onClick={() => { setEditingId(child.id); setEditName(child.name); }} className="w-7 h-7 rounded flex items-center justify-center text-primary hover:bg-primary/10"><Pencil className="w-3.5 h-3.5" /></button>
                                      {activeTab === "child" && (
                                        <button onClick={() => deleteChild(main.id, sub.id, child.id)} className="w-7 h-7 rounded flex items-center justify-center text-destructive hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5" /></button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
