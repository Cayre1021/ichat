import React from 'react';

const icons = {
  chat: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="#2f6ea5"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
  ),
  people: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="#7b1fa2"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
  ),
};

export default function EmptyState({ icon = 'chat', title, description, cta, ctaColor, onCta }) {
  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'60px 32px 80px'}}>
      <div className="float-icon" style={{width:80,height:80,borderRadius:'50%',background:'linear-gradient(135deg,#e8f4fd,#d0e8f5)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:20}}>
        {icons[icon] || icons.chat}
      </div>
      <h3 style={{margin:'0 0 8px',fontSize:17,color:'var(--primary-text)',fontWeight:600}}>{title}</h3>
      {description && (
        <p style={{margin:'0 0 20px',fontSize:14,color:'var(--secondary-text)',lineHeight:1.5,whiteSpace:'pre-wrap'}}>{description}</p>
      )}
      {cta && onCta && (
        <div
          onClick={onCta}
          style={{background:ctaColor||'var(--header-bg)',color:'white',padding:'10px 24px',borderRadius:10,fontSize:14,fontWeight:500,cursor:'pointer',boxShadow:`0 4px 12px ${ctaColor||'var(--header-bg)'}4d`}}
        >
          {cta}
        </div>
      )}
    </div>
  );
}
