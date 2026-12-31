/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-43e44e5a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "7a846375d9a34410e585fcbc0ad9374a"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c362f0f622c7dedcfd93016fcd77f371"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e4a5a183544d76e5815eb581cc1cdac5"
  }, {
    "url": "index.html",
    "revision": "3493ea3d218edd6599f8e5207e4045f0"
  }, {
    "url": "icon.svg",
    "revision": "b8792c44d1136ce91daf58aacca73847"
  }, {
    "url": "game-icon.png",
    "revision": "ce82ad49e77962524df105df4c1bd1ad"
  }, {
    "url": "favicon.ico",
    "revision": "d7909f679d9c7ddbdc290d2195b30c07"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e7035fa155e4e8edc2742599d1338832"
  }, {
    "url": "src/assets/images/tea_house_backdrop_1795626509107.jpg",
    "revision": "91af1b26ff8ecff27d7265a9c303c57a"
  }, {
    "url": "src/assets/images/guest_writer_1795626509986.jpg",
    "revision": "38967d5adbf7b4587422a4b52e92e1fd"
  }, {
    "url": "src/assets/images/guest_win_photographer_1795859254147.jpg",
    "revision": "9a5255046de532f99937efd6eb7d30c2"
  }, {
    "url": "src/assets/images/guest_teamaster_classic_1795860705619.jpg",
    "revision": "362143246ed99590e6120bbe85c3d9e1"
  }, {
    "url": "src/assets/images/guest_tawan_orchard_1796057068506.jpg",
    "revision": "610df10a22a97fd9feef6733c6eb34e8"
  }, {
    "url": "src/assets/images/guest_sompong_guard_1796055916809.jpg",
    "revision": "0fd168aec61617ca4534d8d9fb2010f7"
  }, {
    "url": "src/assets/images/guest_somo_human_1795781410921.jpg",
    "revision": "a4b0482801d9ac38a1d43587e8ac509e"
  }, {
    "url": "src/assets/images/guest_somchai_grandpa_1795859229126.jpg",
    "revision": "5cab355b8d71eec7dc52e466e6ac9a8d"
  }, {
    "url": "src/assets/images/guest_praewa_lemontea_1796057049206.jpg",
    "revision": "1f64455f612989db576ae2de40d53e01"
  }, {
    "url": "src/assets/images/guest_ploysai_florist_1795859230160.jpg",
    "revision": "57f653127e04e62a9461336998bb1d1f"
  }, {
    "url": "src/assets/images/guest_pheem_vet_1795859252991.jpg",
    "revision": "629342c9776d5f8e3384d2745a694ea1"
  }, {
    "url": "src/assets/images/guest_non_architect_1795859226814.jpg",
    "revision": "3a0695c1a7561477ed2228ffd968c715"
  }, {
    "url": "src/assets/images/guest_niran_storyteller_1796055773964.jpg",
    "revision": "6cdff2176f56fc388b214c22b403a2c5"
  }, {
    "url": "src/assets/images/guest_mococo_girl_1795860705637.jpg",
    "revision": "2d3314d60f1ed9716de1a6d7fc837ae5"
  }, {
    "url": "src/assets/images/guest_milin_student_1795859228444.jpg",
    "revision": "9cd5e5d6096686062e1db61e6833bd38"
  }, {
    "url": "src/assets/images/guest_meilin_pastry_1795859253412.jpg",
    "revision": "a037e106a52b4f982ce58693cd7c437d"
  }, {
    "url": "src/assets/images/guest_lunglek_driver_1796055775762.jpg",
    "revision": "86058b2cb74715e344b983ef8b819ea5"
  }, {
    "url": "src/assets/images/guest_kiryu_musician_1795859230534.jpg",
    "revision": "4d8d85fabca3fbe7df4274e4bab247c3"
  }, {
    "url": "src/assets/images/guest_kindred_spirit_1795860705820.jpg",
    "revision": "752c1c1fe54a38f419ce55a671d44161"
  }, {
    "url": "src/assets/images/guest_khaohom_nurse_1796055775435.jpg",
    "revision": "b2fb7d9005859d9aababa36db91414a8"
  }, {
    "url": "src/assets/images/guest_kenji_watchmaker_1796055773100.jpg",
    "revision": "442df5a4ab7d835215af56f6bf3f1d2b"
  }, {
    "url": "src/assets/images/guest_grandma_1795626510510.jpg",
    "revision": "2497e8d45b00e1887e5b46fe4efa6b79"
  }, {
    "url": "src/assets/images/guest_fahsai_bookstore_1796055774191.jpg",
    "revision": "3ecffb3ab9c5be1d21aa1e30109b02c3"
  }, {
    "url": "src/assets/images/guest_drdao_astronomer_1796055915535.jpg",
    "revision": "38e6d666b4016df4e191b2c64f77aff5"
  }, {
    "url": "src/assets/images/guest_djmidnight_radio_1796055776039.jpg",
    "revision": "af42e1c519f194aac80fb87107e53c3d"
  }, {
    "url": "src/assets/images/guest_diego_dapper_1795860706465.jpg",
    "revision": "429e26c6bc7fd6946dbf992e2f8add81"
  }, {
    "url": "src/assets/images/guest_cicada_agent_1795860705872.jpg",
    "revision": "0cae7694415dd385c1f5e2f5c6766e9e"
  }, {
    "url": "src/assets/images/guest_chefpao_ramen_1796055915137.jpg",
    "revision": "af9fcbb9593bee455c4e11d083ca9f5e"
  }, {
    "url": "src/assets/images/guest_chandra_music_1795859254499.jpg",
    "revision": "c7b2d4c478d9013cb80e9a2d5ce7186f"
  }, {
    "url": "src/assets/images/guest_cat_1795626509273.jpg",
    "revision": "75e367219ed737a9c7eefe00a6e32a91"
  }, {
    "url": "src/assets/images/app_game_icon_1795686007538.jpg",
    "revision": "b77b0a9c04971d9f0c8b710444467234"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-CwWFknx3.css",
    "revision": null
  }, {
    "url": "assets/index-BK8Uiuk5.js",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261231_002343_Chrome_e4d0409f.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261231_001118_Chrome_bd8e2ab1.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261231_001106_Chrome_a87cc855.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_145205_Chrome_8afa3966.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_142542_Chrome_c8ade8c9.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_135329_Chrome_fa73a12a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261130-233012_eea40aff.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261130-232515_0b23d9d7.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261130-231657_2_186f936a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261130-231610_ab1fa683.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261130-231610_2_7cfaf848.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128_153241_Chrome_47759655.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-182429_95795e97.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-174400_2_45705231.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-163302_9ab4cb27.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-140621_2_bb3da619.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-200155_2_8f4a6b98.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-183859_9c2747d6.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-183648_c3308cb6.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-183614_cfaeda1e.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_105010_Roblox_6823a39e.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_105005_Roblox_6f90df10.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_104953_Roblox_6d41fa83.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_104945_Roblox_1a9bb207.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_104940_Roblox_36ab8917.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_104931_Roblox_a8ba7f74.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_104922_Roblox_b032b85b.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126_091226__3D_52b7fb42.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126-205900_926c12ae.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261126-094611_2_d6029c6c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG_20261126_093302_147f7c51.png",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG_20261126_093229_31ee98ab.png",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG_20261126_093144_924b39c4.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e7035fa155e4e8edc2742599d1338832"
  }, {
    "url": "favicon.ico",
    "revision": "d7909f679d9c7ddbdc290d2195b30c07"
  }, {
    "url": "game-icon.png",
    "revision": "ce82ad49e77962524df105df4c1bd1ad"
  }, {
    "url": "icon.svg",
    "revision": "b8792c44d1136ce91daf58aacca73847"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e4a5a183544d76e5815eb581cc1cdac5"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c362f0f622c7dedcfd93016fcd77f371"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7a846375d9a34410e585fcbc0ad9374a"
  }, {
    "url": "assets/aistudio/_____-_Smoke_in_the_Glass_402718f9.m4a",
    "revision": "732b2e55e10cea91f985bc6bb3702dfb"
  }, {
    "url": "manifest.webmanifest",
    "revision": "1dce5f40cea0ef161f2cc3c44c595b1b"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/\/version\.json$/]
  }));
  workbox.registerRoute(/\/version\.json(?:\?.*)?$/i, new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
