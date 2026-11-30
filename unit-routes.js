// Public unit numbers follow the catalogue; stored material IDs remain stable.
export const foundationMaterials = materials => materials.filter(m=>!m.id.startsWith('grammar-sounds-'));
export function unitRoute(materials,id){
 const aliases={'grammar-sounds-basic':'lesson-02','grammar-sounds-glides':'lesson-13'};
 const index=foundationMaterials(materials).findIndex(m=>m.id===(aliases[id]||id));
 return index<0?null:'unit/'+(index+1);
}
export function unitMaterialId(materials,number){
 if(!/^[1-9]\d*$/u.test(String(number)))return null;
 return foundationMaterials(materials)[Number(number)-1]?.id||null;
}
