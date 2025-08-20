import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, useFBX, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { TextureLoader } from 'three';

const GLBScene = ({ path, position = { x: 0, y: 0, z: 0 }, rotation = [0, 0, 0], scale = 1 }) => {
  const { scene } = useGLTF(path);
  useEffect(() => {
    scene.position.set(position.x, position.y, position.z);
    scene.rotation.set(rotation[0], rotation[1], rotation[2]);
    scene.scale.set(scale, scale, scale);
  }, [scene, position, rotation, scale]);

  return <primitive object={scene} />;
};

const FBXModel = ({ path, position, scale = 1, rotation = [0, 0, 0] }) => {
  const fbx = useFBX(path);
  const mixer = useRef(null);

  useEffect(() => {
    mixer.current = new THREE.AnimationMixer(fbx);
    if (fbx.animations.length) {
      const action = mixer.current.clipAction(fbx.animations[0]);
      action.play();
    }
  }, [fbx]);

  useFrame((state, delta) => {
    mixer.current?.update(delta);
  });

  useEffect(() => {
    fbx.position.set(position.x, position.y, position.z); // Set the initial position
    fbx.scale.set(scale, scale, scale); // Set the scale
    fbx.rotation.set(rotation[0], rotation[1], rotation[2]); // Set the rotation
  }, [fbx, position, scale, rotation]);

  return <primitive object={fbx} />;
};

const ChandelierLight = () => {
  const lightRef = useRef();

  useFrame(({ clock }) => {
    const elapsedTime = clock.getElapsedTime();
    if (lightRef.current) {
      lightRef.current.position.y = 5 + Math.sin(elapsedTime) * 0.5; // Light oscillates up and down
    }
  });

  return (
    <pointLight ref={lightRef} intensity={150} distance={100} position={[37, 5, -16]} color={0xffffff} />
  );
};

const FBXViewer = () => {
  const [position, setPosition] = useState({ x: -16, y: -10, z: -15 });
  const texture = useLoader(TextureLoader, '/wfb-feature-world.jpg');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        setPosition((pos) => ({ ...pos, x: pos.x - 0.1 }));
      }
      if (event.key === 'ArrowRight') {
        setPosition((pos) => ({ ...pos, x: pos.x + 0.1 }));
      }
      if (event.key === 'ArrowUp') {
        setPosition((pos) => ({ ...pos, z: pos.z - 0.1 }));
      }
      if (event.key === 'ArrowDown') {
        setPosition((pos) => ({ ...pos, z: pos.z + 0.1 }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const prayModels = [
    { path: '/dancer-1.fbx', position: { x: 35, y: -1.35, z: -10 }, rotation: [0, Math.PI / 2, 0] },
    { path: '/dancer-2.fbx', position: { x: 30, y: -1.35, z: -8 }, rotation: [0, Math.PI / 2, 0] },
    { path: '/dancer-3.fbx', position: { x: 32, y: -1.35, z: -26 }, rotation: [0, Math.PI / 2, 0] },
    { path: '/dancer-4.fbx', position: { x: 31, y: -1.35, z: -25 }, rotation: [0, Math.PI / 2, 0] },
    { path: '/dancer-5.fbx', position: { x: 36, y: -1.35, z: -15 }, rotation: [0, Math.PI / 2, 0] },
    { path: '/dancer-6.fbx', position: { x: 37, y: -1.35, z: -20 }, rotation: [0, Math.PI / 2, 0] },
  ];

  return (
    <Canvas style={{ width: '100vw', height: '100vh' }} camera={{ position: [30, 1, -15], fov: 75 }}>
      <ambientLight intensity={1} />
      <directionalLight position={[10, 10, 10]} intensity={0.5} />
      <directionalLight position={[-10, 10, 10]} intensity={0.5} />
      <directionalLight position={[6, 15, -12]} intensity={0.5} />
      <directionalLight position={[-10, 15, -12]} intensity={0.5} />
      <OrbitControls />
      <primitive attach="background" object={texture} />

      
      <GLBScene path="/batemanap.glb" position={{ x: 0, y: -10, z: -20 }} scale={1} />
      {/* <GLBScene path="/bugatti_veyron.glb" position={{ x: 0, y: 0, z: -2 }} scale={15}  rotation={[0, 15, 0]} />     */}
      <FBXModel path="/murad/Orc Idle.fbx" position={{ x: position.x + 20.7, y: position.y, z: position.z - 17 }} scale={.0485} rotation={[0, 19.7, 0]} />
      <FBXModel path="/bateman_fbxs/Neutral Idle.fbx" position={{ x: position.x + 25, y: position.y, z: position.z - 15 }} scale={7} rotation={[0, 23, 0]} />
      {/* {prayModels.map((model, index) => (
        <FBXModel
          key={index}
          path={model.path}
          position={model.position}
          scale={0.02}
          rotation={model.rotation}
        />
      ))} */}
      <pointLight intensity={500} position={[0, 0, 0]} />
    </Canvas>
  );
};

export default FBXViewer;
