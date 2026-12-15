import * as T from 'three';

export function studio(model:T.Object3D) {
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-3.55,3.55,2.22,-2.22,.1,100);
  const key=new T.DirectionalLight(0xfff9ed,2);
  key.position.set(4,7,4);
  const rim=new T.DirectionalLight(0xffffff,1.8);
  rim.position.set(-5,3,-4);
  scene.add(model,key,rim,new T.HemisphereLight(0xffffff,0xb5a998,1.65));
  const bounds=new T.Box3().setFromObject(model);
  camera.position.set(0,bounds.getCenter(new T.Vector3()).y,15);
  // Soft contact patch under the outsole, narrowed as the toe turns towards the viewer.
  const shadow=new T.Mesh(new T.PlaneGeometry(7,.55),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;
      void main(){
        vec2 p=2.*vUv-1.;
        float a=exp(-3.5*p.y*p.y-2.8*pow(abs(p.x),4.));
        gl_FragColor=vec4(.14,.11,.08,.28*a);
      }`
  }));
  shadow.position.set(0,bounds.min.y-.025,-4);
  scene.add(shadow);
  function pose(yaw=0) {
    shadow.scale.x=.36+.64*Math.abs(Math.cos(yaw));
    model.rotation.set(.16,yaw,0);
  }
  pose();
  return {scene,camera,pose};
}
